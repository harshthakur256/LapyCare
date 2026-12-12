"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  customers,
  enquiries,
  tickets,
  ticketStatusHistory,
} from "@/db/schema";
import { assertAdminSession } from "@/lib/auth";
import { generateNextJobCode } from "@/lib/job-code";

export async function updateEnquiry(
  id: string,
  status: "new" | "contacted" | "closed",
  adminNotes: string
) {
  await assertAdminSession();

  await db
    .update(enquiries)
    .set({
      status,
      adminNotes: adminNotes.trim() || null,
      updatedAt: new Date(),
    })
    .where(eq(enquiries.id, id));

  revalidatePath("/admin/enquiries");
  revalidatePath("/admin");
  return { success: true };
}

export async function convertEnquiryToTicket(enquiryId: string): Promise<{
  success: boolean;
  ticketId?: string;
  jobCode?: string;
  error?: string;
}> {
  const session = await assertAdminSession();

  const rows = await db
    .select()
    .from(enquiries)
    .where(eq(enquiries.id, enquiryId))
    .limit(1);

  if (rows.length === 0) {
    return { success: false, error: "Enquiry not found." };
  }

  const enquiry = rows[0];
  if (enquiry.convertedTicketId) {
    return { success: true, ticketId: enquiry.convertedTicketId };
  }

  // 1. Find or create customer by phone
  const existingCustomer = await db
    .select({ id: customers.id })
    .from(customers)
    .where(eq(customers.phone, enquiry.phone))
    .limit(1);

  let customerId: string;
  if (existingCustomer.length > 0) {
    customerId = existingCustomer[0].id;
  } else {
    const [created] = await db
      .insert(customers)
      .values({
        name: enquiry.name,
        phone: enquiry.phone,
        email: null,
      })
      .returning({ id: customers.id });
    customerId = created.id;
  }

  // 2. Create ticket with status "booked" and pre-filled reported issue
  const jobCode = await generateNextJobCode();
  const [ticket] = await db
    .insert(tickets)
    .values({
      jobCode,
      customerId,
      address: null,
      status: "booked",
      reportedIssue: enquiry.notes || null,
      source: enquiry.type,
      termsAcceptedAt: new Date(),
    })
    .returning({ id: tickets.id });

  await db.insert(ticketStatusHistory).values({
    ticketId: ticket.id,
    fromStatus: null,
    toStatus: "booked",
    note: "Converted from consultation request",
    changedBy: session.adminId,
  });

  await db
    .update(enquiries)
    .set({
      convertedTicketId: ticket.id,
      status: enquiry.status === "new" ? "contacted" : enquiry.status,
      updatedAt: new Date(),
    })
    .where(eq(enquiries.id, enquiryId));

  revalidatePath("/admin/enquiries");
  revalidatePath("/admin/tickets");
  revalidatePath("/admin");

  return { success: true, ticketId: ticket.id, jobCode };
}
