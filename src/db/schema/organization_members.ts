import {
  pgTable,
  uuid,
  timestamp,
  pgEnum,
  unique,
} from "drizzle-orm/pg-core";
import { users } from "./users.ts";
import { organizations } from "./organizations.ts";
import { roles } from "./roles.ts";

export const memberStatusEnum = pgEnum("member_status", [
  "INVITED",
  "ACTIVE",
  "SUSPENDED",
  "LEFT",
]);

export const organizationMembers = pgTable(
  "organization_members",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    organizationId: uuid("organization_id")
      .references(() => organizations.id, {
        onDelete: "cascade",
      })
      .notNull(),

    userId: uuid("user_id")
      .references(() => users.id, {
        onDelete: "cascade",
      })
      .notNull(),

    roleId: uuid("role_id")
      .references(() => roles.id, {
        onDelete: "restrict",
      })
      .notNull(),

    status: memberStatusEnum("status")
      .default("INVITED")
      .notNull(),

    invitedAt: timestamp("invited_at", {
      withTimezone: true,
    }).defaultNow(),

    joinedAt: timestamp("joined_at", {
      withTimezone: true,
    }),

    leftAt: timestamp("left_at", {
      withTimezone: true,
    }),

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
    uniqueMembership: unique().on(
      table.organizationId,
      table.userId,
    ),
  })
);