import {
  pgTable,
  uuid,
  text,
  timestamp,
  inet,
  jsonb,
  pgEnum,
} from "drizzle-orm/pg-core";

import { users } from "./users.ts";
import { organizations } from "./organizations.ts";

export const auditActionEnum = pgEnum("audit_action", [
  "LOGIN",
  "LOGOUT",

  "USER_CREATED",
  "USER_UPDATED",
  "USER_DELETED",
  "USER_BLOCKED",
  "USER_UNBLOCKED",
  "USER_BANNED",

  "ORGANIZATION_CREATED",
  "ORGANIZATION_UPDATED",
  "ORGANIZATION_DELETED",

  "MEMBER_INVITED",
  "MEMBER_JOINED",
  "MEMBER_REMOVED",

  "ROLE_CREATED",
  "ROLE_UPDATED",
  "ROLE_DELETED",

  "PERMISSION_ASSIGNED",
  "PERMISSION_REMOVED",

  "PRODUCT_CREATED",
  "PRODUCT_UPDATED",
  "PRODUCT_DELETED",

  "PRODUCT_SCANNED",

  "OWNERSHIP_TRANSFER",

  "SETTINGS_UPDATED",
]);

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id")
    .defaultRandom()
    .primaryKey(),

  actorId: uuid("actor_id").references(() => users.id, {
    onDelete: "set null",
  }),

  organizationId: uuid("organization_id").references(
    () => organizations.id,
    {
      onDelete: "set null",
    }
  ),

  action: auditActionEnum("action").notNull(),

  entityType: text("entity_type").notNull(),

  entityId: uuid("entity_id"),

  description: text("description"),

  oldValues: jsonb("old_values"),

  newValues: jsonb("new_values"),

  ipAddress: inet("ip_address"),

  userAgent: text("user_agent"),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
});