import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  inet,
} from "drizzle-orm/pg-core";

import { users } from "./users.ts";

export const userSessions = pgTable("user_sessions", {
  id: uuid("id")
    .defaultRandom()
    .primaryKey(),

  userId: uuid("user_id")
    .references(() => users.id, {
      onDelete: "cascade",
    })
    .notNull(),

  /**
   * Store a HASH of the refresh token,
   * never the raw token.
   */
  refreshTokenHash: text("refresh_token_hash")
    .notNull(),

  deviceName: text("device_name"),

  deviceId: text("device_id"),

  ipAddress: inet("ip_address"),

  userAgent: text("user_agent"),

  isRevoked: boolean("is_revoked")
    .default(false)
    .notNull(),

  lastUsedAt: timestamp("last_used_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),

  expiresAt: timestamp("expires_at", {
    withTimezone: true,
  })
    .notNull(),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
});