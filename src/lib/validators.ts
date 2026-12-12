import { z } from "zod";

export const indianPhoneSchema = z
  .string()
  .trim()
  .transform((val) => val.replace(/[\s\-()+]/g, "").replace(/^91(?=\d{10}$)/, "").replace(/^0(?=\d{10}$)/, ""))
  .refine((val) => /^[6-9]\d{9}$/.test(val), {
    message: "Please enter a valid 10-digit Indian mobile number.",
  });

export const bookingFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters).")
    .max(100, "Name is too long."),
  phone: indianPhoneSchema,
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .optional()
    .or(z.literal("")),
  address: z
    .string()
    .trim()
    .max(500, "Address is too long.")
    .optional()
    .or(z.literal("")),
  landmark: z.string().trim().max(150, "Landmark is too long.").optional().or(z.literal("")),
  pincode: z
    .string()
    .trim()
    .refine((val) => val === "" || /^\d{6}$/.test(val), {
      message: "Pincode must be 6 digits, or leave it blank.",
    })
    .optional()
    .or(z.literal("")),
  note: z
    .string()
    .trim()
    .max(400, "Please keep your note under 400 characters.")
    .optional()
    .or(z.literal("")),
  acceptTerms: z.literal(true, {
    message: "Please agree to the Terms and the Backup and Privacy Notice.",
  }),
  website: z.string().max(0).optional().or(z.literal("")), // honeypot
});

export type BookingFormInput = z.infer<typeof bookingFormSchema>;

export const enquiryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(100, "Name is too long."),
  phone: indianPhoneSchema,
  type: z.enum(["buy_laptop", "rent_laptop", "buy_parts"], {
    message: "Please select an enquiry type.",
  }),
  budgetRange: z.enum(
    ["Under ₹15k", "₹15k–25k", "₹25k–40k", "₹40k+", "Not sure"],
    {
      message: "Please select a budget range.",
    }
  ),
  useCase: z.enum(["study", "coding", "gaming", "office", "other"], {
    message: "Please select a primary use case.",
  }),
  preferredBrand: z.string().trim().max(80).optional().or(z.literal("")),
  ramStorageNeeds: z.string().trim().max(120).optional().or(z.literal("")),
  notes: z.string().trim().max(600).optional().or(z.literal("")),
  website: z.string().max(0).optional().or(z.literal("")), // honeypot
});

export type EnquiryFormInput = z.infer<typeof enquiryFormSchema>;

export const consultationFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(100, "Name is too long."),
  phone: indianPhoneSchema,
  topic: z.enum(
    ["repair_advice", "buy_advice", "rent_advice", "parts_advice", "other"],
    {
      message: "Please choose what you need help with.",
    }
  ),
  preferredCallTime: z.enum(["asap", "morning", "afternoon", "evening"], {
    message: "Please select a preferred call time.",
  }),
  note: z
    .string()
    .trim()
    .max(300, "Please keep your note under 300 characters.")
    .optional()
    .or(z.literal("")),
  website: z.string().max(0).optional().or(z.literal("")), // honeypot
});

export type ConsultationFormInput = z.infer<typeof consultationFormSchema>;

export const trackFormSchema = z.object({
  jobCode: z
    .string()
    .trim()
    .toUpperCase()
    .min(5, "Please enter your Job ID (for example, LC-2612-0001).")
    .max(30),
  phone: indianPhoneSchema,
});

export type TrackFormInput = z.infer<typeof trackFormSchema>;

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export const ticketStatusValues = [
  "booked",
  "confirmed",
  "picked_up",
  "diagnosed",
  "quote_sent",
  "approved",
  "declined",
  "repairing",
  "ready",
  "delivered",
  "cancelled",
] as const;

export const diagnosisReportSchema = z.object({
  ticketId: z.string().uuid(),
  findings: z.string().trim().min(5, "Please describe the diagnosis findings."),
  recommendedWork: z.string().trim().min(5, "Please describe the recommended work."),
  estimatedCost: z.coerce.number().int().min(0, "Estimated cost must be 0 or more."),
  estimatedDays: z.coerce.number().int().min(0).max(90).optional().nullable(),
});

export const inventoryItemSchema = z.object({
  title: z.string().trim().min(2, "Title is required.").max(140),
  brand: z.string().trim().min(1, "Brand is required.").max(60),
  model: z.string().trim().min(1, "Model is required.").max(80),
  cpu: z.string().trim().min(1, "CPU is required.").max(80),
  ram: z.string().trim().min(1, "RAM is required.").max(40),
  storage: z.string().trim().min(1, "Storage is required.").max(60),
  screenSize: z.string().trim().max(40).optional().or(z.literal("")),
  gpu: z.string().trim().max(80).optional().or(z.literal("")),
  batteryHealth: z.string().trim().max(60).optional().or(z.literal("")),
  grade: z.enum(["A", "B", "C"]),
  price: z.coerce.number().int().min(0),
  costPrice: z.coerce.number().int().min(0).optional().nullable(),
  status: z.enum(["available", "reserved", "sold"]),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
  photos: z.array(z.string().url()).optional().default([]),
});
