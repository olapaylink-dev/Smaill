import {
  pgTable,
  uuid,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";

import { roles } from "./roles";
import { permissions } from "./permissions.ts";

export const rolePermissions = pgTable(
  "role_permissions",
  {
    id: uuid("id")
      .defaultRandom()
      .primaryKey(),

    roleId: uuid("role_id")
      .references(() => roles.id, {
        onDelete: "cascade",
      })
      .notNull(),

    permissionId: uuid("permission_id")
      .references(() => permissions.id, {
        onDelete: "cascade",
      })
      .notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    uniqueRolePermission: unique().on(
      table.roleId,
      table.permissionId,
    ),
  })
);