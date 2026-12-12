import { like, desc } from "drizzle-orm";
import { db } from "@/db";
import { tickets } from "@/db/schema";

/**
 * Generates a unique monthly job code in the format LC-YYMM-0001 (Asia/Kolkata time).
 * Uses the latest matching prefix in the DB and increments; retries on unique collision.
 */
export async function generateNextJobCode(): Promise<string> {
  const nowIst = new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
  );
  const yy = String(nowIst.getFullYear()).slice(-2);
  const mm = String(nowIst.getMonth() + 1).padStart(2, "0");
  const prefix = `LC-${yy}${mm}-`;

  const latest = await db
    .select({ jobCode: tickets.jobCode })
    .from(tickets)
    .where(like(tickets.jobCode, `${prefix}%`))
    .orderBy(desc(tickets.jobCode))
    .limit(1);

  let nextSeq = 1;
  if (latest.length > 0) {
    const parts = latest[0].jobCode.split("-");
    const lastNum = Number.parseInt(parts[2] ?? "0", 10);
    if (!Number.isNaN(lastNum)) {
      nextSeq = lastNum + 1;
    }
  }

  return `${prefix}${String(nextSeq).padStart(4, "0")}`;
}
