ALTER TABLE "users" ALTER COLUMN "email" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "pi_uid" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "pi_username" varchar(255);--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_pi_uid_unique" UNIQUE("pi_uid");