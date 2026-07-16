ALTER TYPE "public"."transfer_status" ADD VALUE 'EXPIRED';--> statement-breakpoint
ALTER TABLE "product_transfers" ALTER COLUMN "to_owner_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "product_transfers" ADD COLUMN "organization_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "product_transfers" ADD COLUMN "accepted_by" uuid;--> statement-breakpoint
ALTER TABLE "product_transfers" ADD COLUMN "sale_price" numeric(12, 2);--> statement-breakpoint
ALTER TABLE "product_transfers" ADD COLUMN "currency" varchar(5) DEFAULT 'NGN';--> statement-breakpoint
ALTER TABLE "product_transfers" ADD COLUMN "receipt_number" varchar(100);--> statement-breakpoint
ALTER TABLE "product_transfers" ADD COLUMN "transfer_token" uuid DEFAULT gen_random_uuid() NOT NULL;--> statement-breakpoint
ALTER TABLE "product_transfers" ADD COLUMN "expires_at" timestamp with time zone NOT NULL;--> statement-breakpoint
ALTER TABLE "product_transfers" ADD COLUMN "updated_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "product_transfers" ADD CONSTRAINT "product_transfers_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_transfers" ADD CONSTRAINT "product_transfers_accepted_by_users_id_fk" FOREIGN KEY ("accepted_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;