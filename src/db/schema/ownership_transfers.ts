import {
  pgTable,
  uuid,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

import { organizations } from "./organizations.ts";
import { users } from "./users.ts";
import { productItems } from "./product_items.ts";

export const ownershipTransfers = pgTable("ownership_transfers", {
  id: uuid("id")
    .defaultRandom()
    .primaryKey(),

  organizationId: uuid("organization_id")
    .references(() => organizations.id, {
      onDelete: "cascade",
    })
    .notNull(),

  previousOwnerId: uuid("previous_owner_id")
    .references(() => users.id, {
      onDelete: "restrict",
    })
    .notNull(),

  newOwnerId: uuid("new_owner_id")
    .references(() => users.id, {
      onDelete: "restrict",
    })
    .notNull(),

  productItemId: uuid("product_item_id")
    .references(() => productItems.id, {
        onDelete: "cascade",
    })
    .notNull(),

  /**
   * User that initiated the transfer.
   * Usually the current owner or a Super Admin.
   */
  transferredBy: uuid("transferred_by")
    .references(() => users.id, {
      onDelete: "set null",
    }),

  reason: text("reason"),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
});