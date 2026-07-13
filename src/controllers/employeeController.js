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

        console.log("11111111111111111111111111");
    if (!organization) {
        throw new Error(
            "Organization not found.",
        );
    }

    //----------------------------------------------------
    // Role
    //----------------------------------------------------
    console.log("2222222222222222222222222");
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
        console.log("33333333333333333333333");
    if (!role) {
        throw new Error(
            "Role not found.",
        );
    }

    //----------------------------------------------------
    // User
    //----------------------------------------------------
    console.log("444444444444444444444444444444");
    const user =
        await db.query.users.findFirst({
            where: eq(
                users.email,
                email,
            ),
        });

    console.log("555555555555555555555555555");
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
    console.log("666666666666666666666666666");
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
    console.log("777777777777777777777777777");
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

    console.log("88888888888888888888888888");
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