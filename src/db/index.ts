import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;

// Avoid crashing at build time if DATABASE_URL is not set yet
const sql = neon(databaseUrl || "postgresql://placeholder:placeholder@localhost/placeholder");

export const db = drizzle(sql, { schema });

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}
