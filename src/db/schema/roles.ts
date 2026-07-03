import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";
import { organizations } from "./organizations.ts";

export const roles = pgTable(
  "roles",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    organizationId: uuid("organization_id")
      .references(() => organizations.id, {
        onDelete: "cascade",
      })
      .notNull(),

    name: varchar("name", { length: 100 }).notNull(),

    description: text("description"),

    /**
     * System roles cannot be deleted.
     * Examples:
     * Owner
     * Admin
     * Manager
     */
    isSystem: boolean("is_system")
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
  })
);