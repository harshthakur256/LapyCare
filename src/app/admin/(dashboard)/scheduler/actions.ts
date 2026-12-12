"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { customers, tickets, ticketStatusHistory } from "@/db/schema";
import { assertAdminSession } from "@/lib/auth";
import { sendPickupConfirmedEmail } from "@/lib/email";

export async function quickScheduleTicket(formData: FormData) {
  const session = await assertAdminSession();

  const ticketId = String(formData.get("ticketId") || "");
  const date = String(formData.get("date") || "");
  const slot = String(formData.get("slot") || "") as
    | "morning"
    | "afternoon"
    | "evening"
    | "";
  const area = String(formData.get("area") || "").trim();

  if (!ticketId || !date) return;

  const rows = await db
    .select({ ticket: tickets, customer: customers })
    .from(tickets)
    .innerJoin(customers, eq(tickets.customerId, customers.id))
    .where(eq(tickets.id, ticketId))
    .limit(1);

  if (rows.length === 0) return;
  const { ticket, customer } = rows[0];

  const nextStatus = ticket.status === "booked" ? "confirmed" : ticket.status;

  await db
    .update(tickets)
    .set({
      scheduledPickupDate: date,
      pickupSlot: slot || null,
      area: area || ticket.area,
      status: nextStatus,
      updatedAt: new Date(),
    })
    .where(eq(tickets.id, ticketId));

  if (ticket.status === "booked") {
    await db.insert(ticketStatusHistory).values({
      ticketId,
      fromStatus: "booked",
      toStatus: "confirmed",
      note: `Scheduled for ${date}${slot ? ` (${slot})` : ""}`,
      changedBy: session.adminId,
    });

    if (customer.email) {
      await sendPickupConfirmedEmail({
        to: customer.email,
        customerName: customer.name,
        jobCode: ticket.jobCode,
        date,
        slot: slot || null,
      });
    }
  }

  revalidatePath("/admin/scheduler");
  revalidatePath("/admin/tickets");
  revalidatePath("/admin");
}
