import {
    and,
    eq,
} from "drizzle-orm";

import { db } from "../db/index.js";

import {
    employeeInvitations,
} from "../db/schema/employee_invitation.ts";

import {
    organizationMembers,
} from "../db/schema/organization_members.ts";

import { users } from "../db/schema/users.ts";

export const acceptEmployeeInvitation =
    async (
        token,
        userId,
    ) => {

        //----------------------------------------
        // Logged in user
        //----------------------------------------

        const user =
            await db.query.users.findFirst({

                where: eq(
                    users.id,
                    userId,
                ),

            });

        if (!user) {
            throw new Error(
                "User not found.",
            );
        }

        //----------------------------------------
        // Invitation
        //----------------------------------------

        const invitation =
            await db.query.employeeInvitations.findFirst({

                where: eq(
                    employeeInvitations.token,
                    token,
                ),

            });

        if (!invitation) {
            throw new Error(
                "Invitation not found.",
            );
        }

        //----------------------------------------
        // Expired
        //----------------------------------------

        if (
            new Date(invitation.expiresAt) <
            new Date()
        ) {
            throw new Error(
                "Invitation has expired.",
            );
        }

        //----------------------------------------
        // Already accepted?
        //----------------------------------------

        if (
            invitation.status !==
            "pending"
        ) {
            throw new Error(
                "Invitation has already been used.",
            );
        }

        //----------------------------------------
        // Email mismatch
        //----------------------------------------

        if (
            user.email.toLowerCase() !==
            invitation.email.toLowerCase()
        ) {
            throw new Error(
                "This invitation belongs to another email address.",
            );
        }

        //----------------------------------------
        // Already a member?
        //----------------------------------------

        const existing =
            await db.query.organizationMembers.findFirst({

                where: and(
                    eq(
                        organizationMembers.organizationId,
                        invitation.organizationId,
                    ),
                    eq(
                        organizationMembers.userId,
                        user.id,
                    ),
                ),

            });

        if (existing) {
            throw new Error(
                "You are already a member of this organization."
            );
        }

        //----------------------------------------
        // Create member
        //----------------------------------------

        const [member] =
            await db.insert(
                organizationMembers,
            )
            .values({

                organizationId:
                    invitation.organizationId,

                userId:
                    user.id,

                roleId:
                    invitation.roleId,

                status:
                    "active",

                joinedAt:
                    new Date(),

            })
            .returning();

        //----------------------------------------
        // Mark invitation accepted
        //----------------------------------------

        await db
            .update(
                employeeInvitations,
            )
            .set({

                status: "accepted",

                acceptedAt:
                    new Date(),

                acceptedBy:
                    user.id,

            })
            .where(
                eq(
                    employeeInvitations.id,
                    invitation.id,
                ),
            );

        return member;
    };