import {
  pgTable,
  uuid,
  timestamp,
  text,
  doublePrecision,
  inet,
  pgEnum,
} from "drizzle-orm/pg-core";

import { productItems } from "./product_items.ts";
import { users } from "./users.ts";

export const transferStatusEnum = pgEnum("transfer_status", [
  "PENDING",
  "COMPLETED",
  "CANCELLED",
  "REJECTED",
]);

export const productTransfers = pgTable("product_transfers", {
  id: uuid("id")
    .defaultRandom()
    .primaryKey(),

  /**
   * Physical product item being transferred.
   */
  productItemId: uuid("product_item_id")
    .references(() => productItems.id, {
      onDelete: "cascade",
    })
    .notNull(),

  /**
   * Current owner before transfer.
   */
  fromOwnerId: uuid("from_owner_id")
    .references(() => users.id, {
      onDelete: "restrict",
    })
    .notNull(),

  /**
   * New owner.
   */
  toOwnerId: uuid("to_owner_id")
    .references(() => users.id, {
      onDelete: "restrict",
    })
    .notNull(),

  /**
   * User that initiated the transfer.
   * Usually the seller.
   */
  transferredBy: uuid("transferred_by")
    .references(() => users.id, {
      onDelete: "set null",
    }),

  status: transferStatusEnum("status")
    .default("PENDING")
    .notNull(),

  reason: text("reason"),

  latitude: doublePrecision("latitude"),

  longitude: doublePrecision("longitude"),

  ipAddress: inet("ip_address"),

  deviceInfo: text("device_info"),

  completedAt: timestamp("completed_at", {
    withTimezone: true,
  }),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
});