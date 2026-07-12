import crypto from "crypto";

import {
    db,
} from "../db/index.js";

import {
    organizations,
    organizationMembers,
    users,
    roles,
    employeeInvitations,
} from "../db/schema.ts";

import {
    eq,
    and,
} from "drizzle-orm";

export const sendEmployeeInvitation =
async ({
    organizationId,
    email,
    roleId,
    invitedBy,
}) => {

    console.log(organizationId,"  000000000000000000000000000");

    //----------------------------------------------------
    // Organization
    //----------------------------------------------------

    const organization =
        await db.query.organizations.findFirst({
            where: eq(
                organizations.id,
                organizationId,
            ),
        });

    if (!organization) {
        throw new Error(
            "Organization not found.",
        );
    }

    //----------------------------------------------------
    // Role
    //----------------------------------------------------

    const role =
        await db.query.roles.findFirst({
            where: and(
                eq(
                    roles.id,
                    roleId,
                ),
                eq(
                    roles.organizationId,
                    organizationId,
                ),
            ),
        });

    if (!role) {
        throw new Error(
            "Role not found.",
        );
    }

    //----------------------------------------------------
    // User
    //----------------------------------------------------

    const user =
        await db.query.users.findFirst({
            where: eq(
                users.email,
                email,
            ),
        });

    if (user) {

        const member =
            await db.query.organizationMembers.findFirst({
                where: and(
                    eq(
                        organizationMembers.organizationId,
                        organizationId,
                    ),
                    eq(
                        organizationMembers.userId,
                        user.id,
                    ),
                ),
            });

        if (member) {
            throw new Error(
                "User is already an employee.",
            );
        }
    }

    //----------------------------------------------------
    // Invitation
    //----------------------------------------------------

    const token =
        crypto.randomUUID();

    const expiresAt =
        new Date(
            Date.now() +
            7 * 24 * 60 * 60 * 1000,
        );

    const [invitation] =
        await db.insert(
            employeeInvitations,
        )
            .values({
                organizationId,
                email,
                roleId,
                invitedBy,
                token,
                status: "PENDING",
                expiresAt,
            })
            .returning();

    //----------------------------------------------------
    // TODO
    //----------------------------------------------------

    // Send Email

    // await sendInvitationEmail({
    //     email,
    //     organizationName:
    //         organization.name,
    //     token,
    // });

    return invitation;
};


export const inviteEmployee = async (
    req,
    res,
) => {
    try {

        const {
            organizationId,
            email,
            roleId,
            invitedBy,
        } = req.body;

        if (
            !organizationId ||
            !email ||
            !roleId
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "organizationId, email and roleId are required.",
            });
        }

        const invitation =
            await sendEmployeeInvitation({
                organizationId,
                email,
                roleId,
                invitedBy,
            });

        return res.status(201).json({
            success: true,
            message:
                "Invitation sent successfully.",
            invitation,
        });

    } catch (e) {

        console.error(e);

        return res.status(500).json({
            success: false,
            message: e.message,
        });
    }
};