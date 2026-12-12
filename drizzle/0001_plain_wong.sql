CREATE TYPE "public"."consultation_topic" AS ENUM('repair_advice', 'buy_advice', 'rent_advice', 'parts_advice', 'other');--> statement-breakpoint
CREATE TYPE "public"."preferred_call_time" AS ENUM('asap', 'morning', 'afternoon', 'evening');--> statement-breakpoint
ALTER TYPE "public"."enquiry_type" ADD VALUE 'free_consultation';--> statement-breakpoint
ALTER TABLE "tickets" ALTER COLUMN "address" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "enquiries" ADD COLUMN "consultation_topic" "consultation_topic";--> statement-breakpoint
ALTER TABLE "enquiries" ADD COLUMN "preferred_call_time" "preferred_call_time";--> statement-breakpoint
ALTER TABLE "enquiries" ADD COLUMN "converted_ticket_id" uuid;--> statement-breakpoint
ALTER TABLE "enquiries" ADD CONSTRAINT "enquiries_converted_ticket_id_tickets_id_fk" FOREIGN KEY ("converted_ticket_id") REFERENCES "public"."tickets"("id") ON DELETE set null ON UPDATE no action;