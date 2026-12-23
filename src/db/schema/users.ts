import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  timestamp,
  pgEnum,
} from "drizzle-orm/pg-core";

/**
 * Global system role
 */
export const systemRoleEnum = pgEnum("system_role", [
  "USER",
  "ADMIN",
  "SUPER_ADMIN",
]);

/**
 * User status
 */
export const userStatusEnum = pgEnum("user_status", [
  "ACTIVE",
  "BLOCKED",
  "BANNED",
  "DELETED",
]);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),

  firstName: varchar("first_name", { length: 100 }).notNull(),

  lastName: varchar("last_name", { length: 100 }).notNull(),

  email: varchar("email", { length: 255 }).unique(),

  phone: varchar("phone", { length: 20 }).unique(),

  passwordHash: text("password_hash").default(""),

  avatar: text("avatar"),

  emailVerified: boolean("email_verified")
    .default(false)
    .notNull(),

  phoneVerified: boolean("phone_verified")
    .default(false)
    .notNull(),

  systemRole: systemRoleEnum("system_role")
    .default("USER")
    .notNull(),

  status: userStatusEnum("status")
    .default("ACTIVE")
    .notNull(),

  googleId: text("google_id"),
  facebookId: text("facebook_id"),
  piUid: text("pi_uid").unique(),
  piUsername: varchar("pi_username", { length: 255 }),
  authProvider: varchar("auth_provider", { length: 20 }),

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