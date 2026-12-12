"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, isDatabaseConfigured } from "@/db";
import { adminUsers } from "@/db/schema";
import { adminLoginSchema } from "@/lib/validators";
import { ADMIN_COOKIE_NAME, signAdminToken } from "@/lib/auth";

export type LoginResult = {
  error?: string;
};

export async function loginAdmin(rawInput: unknown): Promise<LoginResult> {
  const parsed = adminLoginSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { error: "Invalid email or password." };
  }

  if (!isDatabaseConfigured()) {
    return { error: "Database is not configured." };
  }

  const email = parsed.data.email.trim().toLowerCase();
  const password = parsed.data.password;

  try {
    const users = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, email))
      .limit(1);

    if (users.length === 0) {
      return { error: "Invalid email or password." };
    }

    const user = users[0];
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return { error: "Invalid email or password." };
    }

    await db
      .update(adminUsers)
      .set({ lastLoginAt: new Date() })
      .where(eq(adminUsers.id, user.id));

    const token = await signAdminToken({
      adminId: user.id,
      email: user.email,
      name: user.name,
    });

    const cookieStore = await cookies();
    cookieStore.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
  } catch (err) {
    console.error("[loginAdmin error]", err);
    return { error: "Unable to sign in right now. Please try again." };
  }

  redirect("/admin");
}

export async function logoutAdmin() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
  redirect("/admin/login");
}
