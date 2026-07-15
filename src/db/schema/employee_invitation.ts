
import {
  pgTable,
  uuid,
  timestamp,
  pgEnum,
  unique,
  varchar,
  text,
} from "drizzle-orm/pg-core";
import { organizations } from "./organizations.ts";
import { roles } from "./roles.ts";
import { users } from "./users.ts";

export const employeeInvitations =
pgTable(
    "employee_invitations",
    {

        id: uuid("id")
            .defaultRandom()
            .primaryKey(),

        organizationId:
            uuid("organization_id")
                .notNull()
                .references(
                    () => organizations.id,
                ),

        email:
            varchar(
                "email",
                { length: 255 },
            ).notNull(),

        roleId:
            uuid("role_id")
                .notNull()
                .references(
                    () => roles.id,
                ),

        invitedBy:
            uuid("invited_by")
                .references(
                    () => users.id,
                ),

        acceptedBy: uuid("accepted_by").references(
                () => users.id,
            ),

        token:
            text("token")
                .notNull(),

        status:
            varchar(
                "status",
                { length: 20 },
            )
                .default("PENDING"),

        expiresAt:
            timestamp(
                "expires_at",
            ),

        acceptedAt:
            timestamp(
                "accepted_at",
            ),

        createdAt:
            timestamp(
                "created_at",
            )
                .defaultNow(),

        updatedAt:
            timestamp(
                "updated_at",
            )
                .defaultNow(),
    },
);