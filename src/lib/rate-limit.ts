import { eq } from "drizzle-orm";
import { db, isDatabaseConfigured } from "@/db";
import { rateLimits } from "@/db/schema";

const memoryStore = new Map<string, { count: number; resetAt: number }>();

/**
 * Lightweight rate limiter: DB-backed when DATABASE_URL is set, with in-memory fallback.
 * Default: 5 submissions per IP per hour.
 */
export async function checkRateLimit(
  key: string,
  limit = 5,
  windowMs = 60 * 60 * 1000
): Promise<{ allowed: boolean; remaining: number }> {
  const now = Date.now();

  if (!isDatabaseConfigured()) {
    const entry = memoryStore.get(key);
    if (!entry || entry.resetAt <= now) {
      memoryStore.set(key, { count: 1, resetAt: now + windowMs });
      return { allowed: true, remaining: limit - 1 };
    }
    if (entry.count >= limit) {
      return { allowed: false, remaining: 0 };
    }
    entry.count += 1;
    return { allowed: true, remaining: limit - entry.count };
  }

  try {
    const rows = await db
      .select()
      .from(rateLimits)
      .where(eq(rateLimits.key, key))
      .limit(1);

    if (rows.length === 0 || rows[0].resetAt.getTime() <= now) {
      const resetAt = new Date(now + windowMs);
      await db
        .insert(rateLimits)
        .values({ key, count: 1, resetAt })
        .onConflictDoUpdate({
          target: rateLimits.key,
          set: { count: 1, resetAt },
        });
      return { allowed: true, remaining: limit - 1 };
    }

    if (rows[0].count >= limit) {
      return { allowed: false, remaining: 0 };
    }

    const nextCount = rows[0].count + 1;
    await db
      .update(rateLimits)
      .set({ count: nextCount })
      .where(eq(rateLimits.key, key));
    return { allowed: true, remaining: limit - nextCount };
  } catch {
    // Never fail a legitimate user request if rate_limits table isn't migrated yet
    return { allowed: true, remaining: limit };
  }
}
