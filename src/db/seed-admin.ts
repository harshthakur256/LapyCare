import { config } from "dotenv";
config({ path: ".env.local" });
config({ path: ".env" });

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
  }

  const { db } = await import("./index");
  const { adminUsers } = await import("./schema");

  async function seedAdminUser(name: string, email: string, password: string) {
    const normalizedEmail = email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(password, 12);

    const existing = await db
      .select({ id: adminUsers.id })
      .from(adminUsers)
      .where(eq(adminUsers.email, normalizedEmail))
      .limit(1);

    if (existing.length > 0) {
      await db
        .update(adminUsers)
        .set({ name, passwordHash })
        .where(eq(adminUsers.id, existing[0].id));
      console.log(`Updated admin user: ${normalizedEmail}`);
    } else {
      await db.insert(adminUsers).values({
        name,
        email: normalizedEmail,
        passwordHash,
      });
      console.log(`Created admin user: ${normalizedEmail}`);
    }
  }

  const admins: Array<{ name: string; email?: string; password?: string }> = [
    {
      name: "Admin 1",
      email: process.env.ADMIN1_EMAIL,
      password: process.env.ADMIN1_PASSWORD,
    },
    {
      name: "Admin 2",
      email: process.env.ADMIN2_EMAIL,
      password: process.env.ADMIN2_PASSWORD,
    },
  ];

  let seededCount = 0;
  for (const admin of admins) {
    if (admin.email && admin.password) {
      await seedAdminUser(admin.name, admin.email, admin.password);
      seededCount++;
    }
  }

  if (seededCount === 0) {
    console.warn(
      "No ADMIN1_EMAIL/ADMIN1_PASSWORD or ADMIN2_EMAIL/ADMIN2_PASSWORD found in environment."
    );
  } else {
    console.log(`Seeded ${seededCount} admin user(s).`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Failed to seed admin users:", err);
    process.exit(1);
  });
