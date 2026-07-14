import { db } from "../db/index.js";

import {
    organizations,
    roles,
} from "../db/schema.ts";

import {
    and,
    eq,
} from "drizzle-orm";

export const createOrganizationRole = async ({
    organizationId,
    name,
    description,
    permissions,
    isDefault,
}) => {

    //--------------------------------------------------
    // Check Organization
    //--------------------------------------------------
   // console.log("aaaaaaa");
    const organization =
        await db.query.organizations.findFirst({
            where: eq(
                organizations.id,
                organizationId,
            ),
        });

    if (!organization) {
        throw new Error(
            "Organization not found."
        );
    }

    //--------------------------------------------------
    // Duplicate Role
    //--------------------------------------------------

    const existingRole =
        await db.query.roles.findFirst({
            where: and(
                eq(
                    roles.organizationId,
                    organizationId,
                ),
                eq(
                    roles.name,
                    name,
                ),
            ),
        });

    if (existingRole) {
        throw new Error(
            "A role with this name already exists."
        );
    }

    //--------------------------------------------------
    // If default, remove existing default
    //--------------------------------------------------

    if (isDefault) {

        await db.update(roles)
            .set({
                isDefault: false,
            })
            .where(
                eq(
                    roles.organizationId,
                    organizationId,
                ),
            );

    }

    //--------------------------------------------------
    // Create
    //--------------------------------------------------

    const [role] = await db
        .insert(roles)
        .values({

            organizationId,

            name,

            description,

            permissions,

            isDefault,

            isSystem: false,

        })
        .returning();

    return role;
};