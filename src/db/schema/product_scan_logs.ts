import {
  pgTable,
  uuid,
  timestamp,
  text,
  doublePrecision,
  inet,
  pgEnum,
  boolean,
} from "drizzle-orm/pg-core";

import { productItems } from "./product_items.ts";
import { users } from "./users.ts";
import { productTransfers } from "./product_transfers.ts";

export const scanResultEnum = pgEnum("scan_result", [
  "GENUINE",
  "NOT_FOUND",
  "COUNTERFEIT",
  "RECALLED",
  "EXPIRED",
  "BLOCKED",
]);

export const scanSourceEnum = pgEnum("scan_source", [
  "MANUFACTURER",
  "DISTRIBUTOR",
  "RETAILER",
  "CUSTOMER",
  "ADMIN",
]);

export const productScans = pgTable("product_scans", {
  id: uuid("id")
    .defaultRandom()
    .primaryKey(),

  /**
   * Physical product scanned.
   * Nullable because NOT_FOUND scans won't have a matching item.
   */
  productItemId: uuid("product_item_id")
    .references(() => productItems.id, {
      onDelete: "set null",
    }),

  scannedBy: uuid("scanned_by")
    .references(() => users.id, {
      onDelete: "set null",
    }),

  /**
   * What QR/verification code was scanned.
   * Useful even when no product is found.
   */
  scannedCode: text("scanned_code").notNull(),

  result: scanResultEnum("result")
    .notNull(),

  source: scanSourceEnum("source")
    .notNull(),

  latitude: doublePrecision("latitude"),

  longitude: doublePrecision("longitude"),

  ipAddress: inet("ip_address"),

  deviceInfo: text("device_info"),

  isOwnerAtScan: boolean("is_owner_at_scan")
    .default(false)
    .notNull(),

  notes: text("notes"),

  transferId: uuid("transfer_id")
  .references(() => productTransfers.id,{
      onDelete:"set null",
  }),

  scannedAt: timestamp("scanned_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
});