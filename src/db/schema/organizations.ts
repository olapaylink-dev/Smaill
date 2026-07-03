import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { users } from "./users.ts";

export const organizationTypeEnum = pgEnum("organization_type", [
  "COMPANY",
  "ORGANIZATION",
]);

export const organizationStatusEnum = pgEnum("organization_status", [
  "PENDING",
  "ACTIVE",
  "SUSPENDED",
  "BLOCKED",
]);

export const organizations = pgTable("organizations", {
  id: uuid("id").defaultRandom().primaryKey(),

  ownerId: uuid("owner_id")
    .references(() => users.id, {
      onDelete: "cascade",
    })
    .notNull(),

  type: organizationTypeEnum("type").notNull(),

  name: varchar("name", { length: 255 }).notNull(),

  description: text("description"),

  logo: text("logo"),

  email: varchar("email", { length: 255 }),

  phone: varchar("phone", { length: 20 }),

  website: text("website"),

  country: varchar("country", { length: 100 }),

  state: varchar("state", { length: 100 }),

  city: varchar("city", { length: 100 }),

  address: text("address"),

  isVerified: boolean("is_verified")
    .default(false)
    .notNull(),

  status: organizationStatusEnum("status")
    .default("PENDING")
    .notNull(),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
});