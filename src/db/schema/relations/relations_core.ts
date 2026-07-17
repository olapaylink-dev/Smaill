import { relations } from "drizzle-orm";

import { users } from "../users.ts";
import { organizations } from "../organizations.ts";
import { organizationMembers } from "../organization_members.ts";
import { roles } from "../roles.ts";

import { productCatalog } from "../product_catalog.ts";
import { productItems } from "../product_items.ts";
import { productTransfers } from "../product_transfers.ts";
import { productScans } from "../product_scan_logs.ts";

import { employeeInvitations } from "../employee_invitation.ts";
import { auditLogs } from "../audit_logs.ts";
import { userSessions } from "../user_sessions.ts";

////////////////////////////////////////////////////////////
//
// USERS
//
////////////////////////////////////////////////////////////

export const usersRelations = relations(users, ({ many }) => ({

    //-----------------------------------------
    // Organizations
    //-----------------------------------------

    ownedOrganizations: many(organizations, {
        relationName: "organizationOwner",
    }),

    memberships: many(organizationMembers),

    //-----------------------------------------
    // Products
    //-----------------------------------------

    createdProducts: many(productCatalog, {
        relationName: "productCreator",
    }),

    ownedProductItems: many(productItems, {
        relationName: "currentOwner",
    }),

    //-----------------------------------------
    // Transfers
    //-----------------------------------------

    transfersFrom: many(productTransfers, {
        relationName: "fromOwner",
    }),

    transfersTo: many(productTransfers, {
        relationName: "toOwner",
    }),

    transfersCreated: many(productTransfers, {
        relationName: "transferredBy",
    }),

    transfersAccepted: many(productTransfers, {
        relationName: "acceptedBy",
    }),

    //-----------------------------------------
    // Product scans
    //-----------------------------------------

    scans: many(productScans),

    //-----------------------------------------
    // Invitations
    //-----------------------------------------

    invitations: many(employeeInvitations),

    //-----------------------------------------
    // Sessions
    //-----------------------------------------

    sessions: many(userSessions),

    //-----------------------------------------
    // Audit logs
    //-----------------------------------------

    auditLogs: many(auditLogs),

}));

////////////////////////////////////////////////////////////
//
// ORGANIZATIONS
//
////////////////////////////////////////////////////////////

export const organizationsRelations = relations(
    organizations,
    ({ one, many }) => ({

        owner: one(users, {
            fields: [organizations.ownerId],
            references: [users.id],
            relationName: "organizationOwner",
        }),

        members: many(organizationMembers),

        roles: many(roles),

        products: many(productCatalog),

        invitations: many(employeeInvitations),

    }),
);

////////////////////////////////////////////////////////////
//
// ORGANIZATION MEMBERS
//
////////////////////////////////////////////////////////////

export const organizationMembersRelations = relations(
    organizationMembers,
    ({ one }) => ({

        organization: one(organizations, {
            fields: [organizationMembers.organizationId],
            references: [organizations.id],
        }),

        user: one(users, {
            fields: [organizationMembers.userId],
            references: [users.id],
        }),

        role: one(roles, {
            fields: [organizationMembers.roleId],
            references: [roles.id],
        }),

    }),
);

////////////////////////////////////////////////////////////
//
// ROLES
//
////////////////////////////////////////////////////////////

export const rolesRelations = relations(
    roles,
    ({ one, many }) => ({

        organization: one(organizations, {
            fields: [roles.organizationId],
            references: [organizations.id],
        }),

        members: many(organizationMembers),

    }),
);