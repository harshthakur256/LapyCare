import {
  pgTable,
  pgEnum,
  uuid,
  text,
  integer,
  timestamp,
  date,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const ticketStatusEnum = pgEnum("ticket_status", [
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
]);

export const pickupSlotEnum = pgEnum("pickup_slot", [
  "morning",
  "afternoon",
  "evening",
]);

export const paymentMethodEnum = pgEnum("payment_method", ["cash", "upi"]);

export const enquiryTypeEnum = pgEnum("enquiry_type", [
  "buy_laptop",
  "rent_laptop",
  "buy_parts",
  "free_consultation",
]);

export const consultationTopicEnum = pgEnum("consultation_topic", [
  "repair_advice",
  "buy_advice",
  "rent_advice",
  "parts_advice",
  "other",
]);

export const preferredCallTimeEnum = pgEnum("preferred_call_time", [
  "asap",
  "morning",
  "afternoon",
  "evening",
]);

export const enquiryUseCaseEnum = pgEnum("enquiry_use_case", [
  "study",
  "coding",
  "gaming",
  "office",
  "other",
]);

export const enquiryStatusEnum = pgEnum("enquiry_status", [
  "new",
  "contacted",
  "closed",
]);

export const inventoryGradeEnum = pgEnum("inventory_grade", ["A", "B", "C"]);

export const inventoryStatusEnum = pgEnum("inventory_status", [
  "available",
  "reserved",
  "sold",
]);

export type PartUsed = {
  name: string;
  cost: number;
};

export const customers = pgTable(
  "customers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    email: text("email"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [uniqueIndex("customers_phone_idx").on(table.phone)]
);

export const adminUsers = pgTable(
  "admin_users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  },
  (table) => [uniqueIndex("admin_users_email_idx").on(table.email)]
);

export const tickets = pgTable(
  "tickets",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    jobCode: text("job_code").notNull(),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "restrict" }),
    address: text("address"),
    landmark: text("landmark"),
    pincode: text("pincode"),
    area: text("area"),
    status: ticketStatusEnum("status").default("booked").notNull(),
    scheduledPickupDate: date("scheduled_pickup_date"),
    pickupSlot: pickupSlotEnum("pickup_slot"),
    deviceType: text("device_type"),
    brand: text("brand"),
    model: text("model"),
    serialNumber: text("serial_number"),
    reportedIssue: text("reported_issue"),
    pickupConditionNotes: text("pickup_condition_notes"),
    accessoriesReceived: text("accessories_received"),
    pickupPhotos: jsonb("pickup_photos").$type<string[]>().default([]).notNull(),
    diagnosisNotes: text("diagnosis_notes"),
    partsUsed: jsonb("parts_used").$type<PartUsed[]>().default([]).notNull(),
    quoteAmount: integer("quote_amount"),
    finalAmount: integer("final_amount"),
    partsCostTotal: integer("parts_cost_total"),
    quoteApprovedAt: timestamp("quote_approved_at", { withTimezone: true }),
    approvalNote: text("approval_note"),
    paymentMethod: paymentMethodEnum("payment_method"),
    deliveredAt: timestamp("delivered_at", { withTimezone: true }),
    source: text("source"),
    termsAcceptedAt: timestamp("terms_accepted_at", {
      withTimezone: true,
    }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("tickets_job_code_idx").on(table.jobCode),
    index("tickets_status_idx").on(table.status),
    index("tickets_created_at_idx").on(table.createdAt),
    index("tickets_customer_id_idx").on(table.customerId),
    index("tickets_scheduled_date_idx").on(table.scheduledPickupDate),
  ]
);

export const ticketStatusHistory = pgTable(
  "ticket_status_history",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    ticketId: uuid("ticket_id")
      .notNull()
      .references(() => tickets.id, { onDelete: "cascade" }),
    fromStatus: text("from_status"),
    toStatus: text("to_status").notNull(),
    note: text("note"),
    changedBy: uuid("changed_by").references(() => adminUsers.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("ticket_status_history_ticket_idx").on(table.ticketId)]
);

export const callLogs = pgTable(
  "call_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    ticketId: uuid("ticket_id")
      .notNull()
      .references(() => tickets.id, { onDelete: "cascade" }),
    note: text("note").notNull(),
    calledBy: uuid("called_by").references(() => adminUsers.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("call_logs_ticket_idx").on(table.ticketId)]
);

export const diagnosisReports = pgTable(
  "diagnosis_reports",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    ticketId: uuid("ticket_id")
      .notNull()
      .references(() => tickets.id, { onDelete: "cascade" }),
    publicToken: text("public_token").notNull(),
    findings: text("findings").notNull(),
    recommendedWork: text("recommended_work").notNull(),
    estimatedCost: integer("estimated_cost").notNull(),
    estimatedDays: integer("estimated_days"),
    sentViaEmailAt: timestamp("sent_via_email_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("diagnosis_reports_token_idx").on(table.publicToken),
    uniqueIndex("diagnosis_reports_ticket_idx").on(table.ticketId),
  ]
);

export const enquiries = pgTable(
  "enquiries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    type: enquiryTypeEnum("type").notNull(),
    budgetRange: text("budget_range").notNull(),
    useCase: enquiryUseCaseEnum("use_case").notNull(),
    preferredBrand: text("preferred_brand"),
    ramStorageNeeds: text("ram_storage_needs"),
    notes: text("notes"),
    status: enquiryStatusEnum("status").default("new").notNull(),
    consultationTopic: consultationTopicEnum("consultation_topic"),
    preferredCallTime: preferredCallTimeEnum("preferred_call_time"),
    convertedTicketId: uuid("converted_ticket_id").references(() => tickets.id, {
      onDelete: "set null",
    }),
    adminNotes: text("admin_notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("enquiries_status_idx").on(table.status),
    index("enquiries_type_idx").on(table.type),
    index("enquiries_created_at_idx").on(table.createdAt),
    index("enquiries_phone_idx").on(table.phone),
  ]
);

export const inventory = pgTable(
  "inventory",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    title: text("title").notNull(),
    brand: text("brand").notNull(),
    model: text("model").notNull(),
    cpu: text("cpu").notNull(),
    ram: text("ram").notNull(),
    storage: text("storage").notNull(),
    screenSize: text("screen_size"),
    gpu: text("gpu"),
    batteryHealth: text("battery_health"),
    grade: inventoryGradeEnum("grade").notNull(),
    price: integer("price").notNull(),
    costPrice: integer("cost_price"),
    status: inventoryStatusEnum("status").default("available").notNull(),
    notes: text("notes"),
    photos: jsonb("photos").$type<string[]>().default([]).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("inventory_status_idx").on(table.status),
    index("inventory_grade_idx").on(table.grade),
    index("inventory_created_at_idx").on(table.createdAt),
  ]
);

export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").default(1).notNull(),
  resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
});
