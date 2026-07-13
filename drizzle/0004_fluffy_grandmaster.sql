ALTER TABLE "roles" ALTER COLUMN "permissions" SET DATA TYPE jsonb;--> statement-breakpoint
ALTER TABLE "roles" ALTER COLUMN "permissions" SET DEFAULT '[]'::jsonb;