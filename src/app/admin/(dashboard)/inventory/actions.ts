"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { inventory } from "@/db/schema";
import { assertAdminSession } from "@/lib/auth";
import { inventoryItemSchema } from "@/lib/validators";

export async function saveInventoryItem(id: string | null, rawInput: unknown) {
  await assertAdminSession();
  const parsed = inventoryItemSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid inventory fields.",
    };
  }

  const data = parsed.data;
  const payload = {
    title: data.title,
    brand: data.brand,
    model: data.model,
    cpu: data.cpu,
    ram: data.ram,
    storage: data.storage,
    screenSize: data.screenSize || null,
    gpu: data.gpu || null,
    batteryHealth: data.batteryHealth || null,
    grade: data.grade,
    price: data.price,
    costPrice: data.costPrice ?? null,
    status: data.status,
    notes: data.notes || null,
    photos: data.photos ?? [],
    updatedAt: new Date(),
  };

  if (id) {
    await db.update(inventory).set(payload).where(eq(inventory.id, id));
  } else {
    await db.insert(inventory).values(payload);
  }

  revalidatePath("/admin/inventory");
  revalidatePath("/admin/enquiries");
  return { success: true };
}

export async function toggleInventoryStatus(
  id: string,
  status: "available" | "reserved" | "sold"
) {
  await assertAdminSession();
  await db
    .update(inventory)
    .set({ status, updatedAt: new Date() })
    .where(eq(inventory.id, id));
  revalidatePath("/admin/inventory");
  revalidatePath("/admin/enquiries");
  return { success: true };
}

export async function deleteInventoryItem(id: string) {
  await assertAdminSession();
  await db.delete(inventory).where(eq(inventory.id, id));
  revalidatePath("/admin/inventory");
  revalidatePath("/admin/enquiries");
  return { success: true };
}
