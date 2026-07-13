import { db } from "../db/index.js";

import {
    roles,
    organizationMembers,
} from "../db/schema.ts";

import {
    eq,
    desc,
    sql,
} from "drizzle-orm";

export const fetchOrganizationRoles =

async (organizationId) => {

    const data = await db
        .select({

            id: roles.id,

            organizationId:
                roles.organizationId,

            name:
                roles.name,

            description:
                roles.description,

            permissions:
                roles.permissions,

            isSystem:
                roles.isSystem,

            // isDefault:
            //     roles.isDefault,

            createdAt:
                roles.createdAt,

            updatedAt:
                roles.updatedAt,

            //---------------------------------
            // Employee Count
            //---------------------------------

            userCount:
                sql`count(${organizationMembers.id})`,
        })

        .from(roles)

        .leftJoin(
            organizationMembers,
            eq(
                organizationMembers.roleId,
                roles.id,
            ),
        )

        .where(
            eq(
                roles.organizationId,
                organizationId,
            ),
        )

        // .groupBy(
        //     roles.id,
        //     roles.organizationId,
        //     roles.name,
        //     roles.description,
        //     roles.permissions,
        //     roles.isSystem,
        //     // roles.isDefault,
        //     roles.createdAt,
        //     roles.updatedAt,
        // )

        // .orderBy(
        //     desc(
        //         roles.createdAt,
        //     ),
        // );

    return data;
};