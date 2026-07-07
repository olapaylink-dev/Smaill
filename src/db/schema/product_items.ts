import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  pgEnum,
  text,
  boolean,
  unique,
} from "drizzle-orm/pg-core";

import { productCatalog } from "./product_catalog.ts";
import { users } from "./users.ts";

export const productItemStatusEnum = pgEnum("product_item_status", [
  "AVAILABLE",
  "SOLD",
  "TRANSFERRED",
  "LOST",
  "DAMAGED",
  "EXPIRED",
  "RECALLED",
]);

export const productItems = pgTable(
  "product_items",
  {
    id: uuid("id")
      .defaultRandom()
      .primaryKey(),

    productId: uuid("product_id")
      .references(() => productCatalog.id, {
        onDelete: "cascade",
      })
      .notNull(),

    /**
     * Visible serial number printed on the product.
     */
    serialNumber: varchar("serial_number", {
      length: 150,
    }).notNull(),

    barcode: varchar("barcode", {
      length: 150,
    }).notNull(),

    /**
     * Secret code encoded in the QR code.
     * Used during verification.
     */
    verificationCode: varchar("verification_code", {
      length: 255,
    }).notNull(),

    /**
     * Current owner of the physical item.
     */
    currentOwnerId: uuid("current_owner_id")
      .references(() => users.id, {
        onDelete: "set null",
      }),

    /**
     * Optional batch number.
     */
    batchNumber: varchar("batch_number", {
      length: 100,
    }),

    manufacturedAt: timestamp("manufactured_at", {
      withTimezone: true,
    }),

    expiresAt: timestamp("expires_at", {
      withTimezone: true,
    }),

    firstActivatedAt: timestamp("first_activated_at", {
      withTimezone: true,
    }),

    status: productItemStatusEnum("status")
      .default("AVAILABLE")
      .notNull(),

    /**
     * Number of times this exact item has been scanned.
     */
    totalScans: varchar("total_scans")
      .$type<number>()
      .default(0)
      .notNull(),

    /**
     * Has this item ever been transferred?
     */
    hasBeenTransferred: boolean("has_been_transferred")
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
    uniqueSerial: unique().on(table.serialNumber),

    uniqueVerificationCode: unique().on(
      table.verificationCode,
    ),
  })
);