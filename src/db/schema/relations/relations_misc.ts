import { relations } from "drizzle-orm";

import { users } from "../users.ts";
import { organizations } from "../organizations.ts";

import { employeeInvitations } from "../employee_invitation.ts";
import { auditLogs } from "../audit_logs.ts";
import { userSessions } from "../user_sessions.ts";

////////////////////////////////////////////////////////////
//
// EMPLOYEE INVITATIONS
//
////////////////////////////////////////////////////////////

export const employeeInvitationsRelations = relations(
    employeeInvitations,
    ({ one }) => ({

        //-----------------------------------------
        // Organization
        //-----------------------------------------

        organization: one(organizations, {
            fields: [employeeInvitations.organizationId],
            references: [organizations.id],
        }),

        //-----------------------------------------
        // User that sent the invitation
        //-----------------------------------------

        invitedByUser: one(users, {
            fields: [employeeInvitations.invitedBy],
            references: [users.id],
            relationName: "employeeInvitedBy",
        }),

    }),
);

////////////////////////////////////////////////////////////
//
// AUDIT LOGS
//
////////////////////////////////////////////////////////////

export const auditLogsRelations = relations(
    auditLogs,
    ({ one }) => ({

        //-----------------------------------------
        // User that performed the action
        //-----------------------------------------

        user: one(users, {
            fields: [auditLogs.id],
            references: [users.id],
        }),

        //-----------------------------------------
        // Organization
        //-----------------------------------------

        organization: one(organizations, {
            fields: [auditLogs.organizationId],
            references: [organizations.id],
        }),

    }),
);

////////////////////////////////////////////////////////////
//
// USER SESSIONS
//
////////////////////////////////////////////////////////////

export const userSessionsRelations = relations(
    userSessions,
    ({ one }) => ({

        //-----------------------------------------
        // User
        //-----------------------------------------

        user: one(users, {
            fields: [userSessions.userId],
            references: [users.id],
        }),

    }),
);