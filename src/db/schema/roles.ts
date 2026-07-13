import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  timestamp,
  unique,
  json,
  jsonb,
} from "drizzle-orm/pg-core";

import { organizations } from "./organizations.ts";

export const roles = pgTable(
  "roles",
  {
    id: uuid("id")
      .defaultRandom()
      .primaryKey(),

    organizationId: uuid("organization_id")
      .references(() => organizations.id, {
        onDelete: "cascade",
      })
      .notNull(),

    name: varchar("name", {
      length: 100,
    }).notNull(),

    description: text("description"),

    /**
     * Permissions assigned to this role.
     *
     * Example:
     * [
     *   "organization.view",
     *   "organization.update",
     *   "employees.invite",
     *   "employees.edit",
     *   "roles.create",
     *   "roles.update",
     *   "products.create",
     *   "products.edit",
     *   "products.delete",
     *   "product_items.create",
     *   "product_items.transfer",
     *   "verification.scan"
     * ]
     */
    permissions: jsonb("permissions")
    .$type<string[]>()
    .notNull()
    .default([]),

    /**
     * System roles cannot be deleted.
     * Examples:
     * Owner
     * Administrator
     */
    isSystem: boolean("is_system")
      .default(false)
      .notNull(),

    /**
     * Default role assigned to newly invited members.
     */
    isDefault: boolean("is_default")
      .default(false)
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
  },
  (table) => ({
    uniqueRoleName: unique().on(
      table.organizationId,
      table.name,
    ),
  }),
);