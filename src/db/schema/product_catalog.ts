import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  boolean,
  pgEnum,
  integer,
  unique,
} from "drizzle-orm/pg-core";

import { organizations } from "./organizations.ts";
import { users } from "./users.ts";

export const productStatusEnum = pgEnum("product_status", [
  "ACTIVE",
  "INACTIVE",
  "DISCONTINUED",
]);

export const productCatalog = pgTable(
  "product_catalog",
  {
    id: uuid("id")
      .defaultRandom()
      .primaryKey(),

    organizationId: uuid("organization_id")
      .references(() => organizations.id, {
        onDelete: "cascade",
      })
      .notNull(),

    createdBy: uuid("created_by")
      .references(() => users.id, {
        onDelete: "set null",
      }),

    /**
     * Product Information
     */
    name: varchar("name", { length: 255 }).notNull(),

    description: text("description"),

    brand: varchar("brand", { length: 150 }),

    sku: varchar("sku", { length: 100 }),

    category: varchar("category", { length: 100 }),

    imageUrl: text("image_url"),

    /**
     * Optional Product Details
     */
    unit: varchar("unit", { length: 50 }),

    weight: varchar("weight", { length: 50 }),

    barcode: varchar("barcode", { length: 100 }),

    /**
     * Product State
     */
    status: productStatusEnum("status")
      .default("ACTIVE")
      .notNull(),

    isVerified: boolean("is_verified")
      .default(false)
      .notNull(),

    /**
     * Statistics
     * These can be updated asynchronously.
     */
    totalItems: integer("total_items")
      .default(0)
      .notNull(),

    totalScans: integer("total_scans")
      .default(0)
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
    
    lastSerialNumber: integer("last_serial_number")
      .default(0)
      .notNull(),
  },
  (table) => ({
    uniqueSkuPerOrganization: unique().on(
      table.organizationId,
      table.sku,
    ),
  })
);