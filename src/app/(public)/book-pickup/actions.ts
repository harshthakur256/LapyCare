"use server";

import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { db, isDatabaseConfigured } from "@/db";
import { customers, tickets, ticketStatusHistory } from "@/db/schema";
import { bookingFormSchema } from "@/lib/validators";
import { generateNextJobCode } from "@/lib/job-code";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  sendBookingReceivedCustomerEmail,
  sendNewBookingAdminEmail,
} from "@/lib/email";

export type BookingActionResult =
  | {
      success: true;
      jobCode: string;
    }
  | {
      success: false;
      error: string;
      fieldErrors?: Record<string, string[]>;
    };

export async function submitPickupBooking(
  rawInput: unknown
): Promise<BookingActionResult> {
  const parsed = bookingFormSchema.safeParse(rawInput);

  if (!parsed.success) {
    return {
      success: false,
      error: "Please check the highlighted fields and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;

  // Honeypot check
  if (data.website && data.website.trim().length > 0) {
    return {
      success: false,
      error: "Submission rejected.",
    };
  }

  if (!isDatabaseConfigured()) {
    return {
      success: false,
      error:
        "Service is not connected to a database yet. Please call or WhatsApp us directly.",
    };
  }

  // Rate limit by IP: 5 submissions per hour
  const hdrs = await headers();
  const forwarded = hdrs.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || hdrs.get("x-real-ip") || "unknown";
  const rl = await checkRateLimit(`booking:${ip}`, 5, 60 * 60 * 1000);
  if (!rl.allowed) {
    return {
      success: false,
      error:
        "Too many booking requests from this connection. Please wait an hour or call us directly.",
    };
  }

  try {
    // 1. Find or create customer by normalized 10-digit phone
    const existingCustomer = await db
      .select()
      .from(customers)
      .where(eq(customers.phone, data.phone))
      .limit(1);

    let customerId: string;
    if (existingCustomer.length > 0) {
      customerId = existingCustomer[0].id;
      // Update name/email if newly provided
      await db
        .update(customers)
        .set({
          name: data.fullName,
          email: data.email ? data.email : existingCustomer[0].email,
        })
        .where(eq(customers.id, customerId));
    } else {
      const [created] = await db
        .insert(customers)
        .values({
          name: data.fullName,
          phone: data.phone,
          email: data.email || null,
        })
        .returning({ id: customers.id });
      customerId = created.id;
    }

    // 2. Generate unique monthly job code (retry up to 3 times on rare race collision)
    let jobCode = "";
    let ticketId = "";
    for (let attempt = 0; attempt < 3; attempt++) {
      jobCode = await generateNextJobCode();
      try {
        const [inserted] = await db
          .insert(tickets)
          .values({
            jobCode,
            customerId,
            address: data.address || null,
            landmark: data.landmark || null,
            pincode: data.pincode || null,
            reportedIssue: data.note || null,
            status: "booked",
            source: "website",
            termsAcceptedAt: new Date(),
          })
          .returning({ id: tickets.id });
        ticketId = inserted.id;
        break;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "";
        if (attempt === 2 || !msg.includes("job_code")) {
          throw err;
        }
      }
    }

    // 3. Initial status history row
    await db.insert(ticketStatusHistory).values({
      ticketId,
      fromStatus: null,
      toStatus: "booked",
      note: "Pickup booked on website",
      changedBy: null,
    });

    // 4. Send emails (non-blocking / never fail booking)
    await Promise.allSettled([
      data.email
        ? sendBookingReceivedCustomerEmail({
            to: data.email,
            customerName: data.fullName,
            jobCode,
          })
        : Promise.resolve(false),
      sendNewBookingAdminEmail({
        jobCode,
        customerName: data.fullName,
        phone: data.phone,
        address: data.address || "To be confirmed on call",
        pincode: data.pincode || null,
        ticketId,
      }),
    ]);

    return {
      success: true,
      jobCode,
    };
  } catch (err) {
    console.error("[submitPickupBooking error]", err);
    return {
      success: false,
      error:
        "Something went wrong while saving your booking. Please try again or call us.",
    };
  }
}
