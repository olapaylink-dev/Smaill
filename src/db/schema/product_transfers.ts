import {
  pgTable,
  uuid,
  timestamp,
  text,
  doublePrecision,
  inet,
  pgEnum,
  numeric,
} from "drizzle-orm/pg-core";

import { productItems } from "./product_items.ts";
import { users } from "./users.ts";
import { varchar } from "drizzle-orm/pg-core";
import { organizations } from "./organizations.ts";

export const transferStatusEnum = pgEnum("transfer_status", [
  "PENDING",
  "COMPLETED",
  "CANCELLED",
  "REJECTED",
  "EXPIRED"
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
    }),

  /**
   * User that initiated the transfer.
   * Usually the seller.
   */
  transferredBy: uuid("transferred_by")
    .references(() => users.id, {
      onDelete: "set null",
    }),

organizationId: uuid("organization_id")
.references(() => organizations.id,{
    onDelete:"cascade",
})
.notNull(),

  acceptedBy: uuid("accepted_by")
  .references(() => users.id,{
      onDelete:"set null",
  }),

  status: transferStatusEnum("status")
    .default("PENDING")
    .notNull(),

  reason: text("reason"),

  //---------------------------------------
    // Sale Information
    //---------------------------------------

  salePrice: numeric("sale_price", {
      precision: 12,
      scale: 2,
  }),

  currency: varchar("currency", {
      length: 5,
  }).default("NGN"),

  receiptNumber: varchar("receipt_number",{
      length:100,
  }),

  //---------------------------------------
  // Transfer
  //---------------------------------------

  transferToken: uuid("transfer_token")
      .defaultRandom()
      .notNull(),

  expiresAt: timestamp("expires_at", {
    withTimezone: true,
  }).notNull(),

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

  updatedAt: timestamp("updated_at", {
    withTimezone:true,
  })
  .defaultNow()
  .notNull(),
});