import { eq } from "drizzle-orm";

import { db } from "../db/index.js";

import {
    employeeInvitations,
} from "../db/schema/employee_invitation.ts";

import { organizations } from "../db/schema/organizations.ts";

import { roles } from "../db/schema/roles.ts";

import { users } from "../db/schema/users.ts";

export const getInvitationByToken = async (
    token,
) => {

    const invitation =
        await db.query.employeeInvitations.findFirst({

            where: eq(
                employeeInvitations.token,
                token,
            ),

        });

    if (!invitation) {
        return null;
    }

    //----------------------------------------------------
    // Expired?
    //----------------------------------------------------

    if (
        new Date(invitation.expiresAt) <
        new Date()
    ) {
        throw new Error(
            "Invitation has expired.",
        );
    }

    //----------------------------------------------------
    // Organization
    //----------------------------------------------------

    const organization =
        await db.query.organizations.findFirst({

            where: eq(
                organizations.id,
                invitation.organizationId,
            ),

        });

    //----------------------------------------------------
    // Role
    //----------------------------------------------------

    const role =
        await db.query.roles.findFirst({

            where: eq(
                roles.id,
                invitation.roleId,
            ),

        });

    //----------------------------------------------------
    // Invited By
    //----------------------------------------------------

    const invitedBy =
        await db.query.users.findFirst({

            where: eq(
                users.id,
                invitation.invitedBy,
            ),

        });

    //----------------------------------------------------
    // Response
    //----------------------------------------------------

    return {

        token: invitation.token,

        email: invitation.email,

        status: invitation.status,

        expiresAt: invitation.expiresAt,

        organization: {

            id: organization.id,

            name: organization.name,

            logo: organization.logo,

            country: organization.country,

        },

        role: {

            id: role.id,

            name: role.name,

            description: role.description,

        },

        invitedBy: {

            id: invitedBy.id,

            name: invitedBy.fullName,

            email: invitedBy.email,

        },

        permissions:
            role.permissions ?? [],

    };

};