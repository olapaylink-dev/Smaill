CREATE TYPE "public"."scan_result" AS ENUM('GENUINE', 'NOT_FOUND', 'COUNTERFEIT', 'RECALLED', 'EXPIRED', 'BLOCKED');--> statement-breakpoint
CREATE TYPE "public"."scan_source" AS ENUM('MANUFACTURER', 'DISTRIBUTOR', 'RETAILER', 'CUSTOMER', 'ADMIN');--> statement-breakpoint
CREATE TABLE "product_scans" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_item_id" uuid,
	"scanned_by" uuid,
	"scanned_code" text NOT NULL,
	"result" "scan_result" NOT NULL,
	"source" "scan_source" NOT NULL,
	"latitude" double precision,
	"longitude" double precision,
	"ip_address" "inet",
	"device_info" text,
	"is_owner_at_scan" boolean DEFAULT false NOT NULL,
	"notes" text,
	"transfer_id" uuid,
	"scanned_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "product_scans" ADD CONSTRAINT "product_scans_product_item_id_product_items_id_fk" FOREIGN KEY ("product_item_id") REFERENCES "public"."product_items"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_scans" ADD CONSTRAINT "product_scans_scanned_by_users_id_fk" FOREIGN KEY ("scanned_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_scans" ADD CONSTRAINT "product_scans_transfer_id_product_transfers_id_fk" FOREIGN KEY ("transfer_id") REFERENCES "public"."product_transfers"("id") ON DELETE set null ON UPDATE no action;