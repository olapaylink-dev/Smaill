import {
    and,
    asc,
    eq,
} from "drizzle-orm";

import { db } from "../db/index.js";

import { productCatalog } from "../db/schema/product_catalog.ts";
import { organizationMembers } from "../db/schema/organization_members.ts";

export const fetchOrganizationProducts = async (
    organizationId,
    userId,
) => {

    //------------------------------------
    // Verify user belongs to organization
    //------------------------------------

    const member =
        await db.query.organizationMembers.findFirst({
            where: and(
                eq(
                    organizationMembers.organizationId,
                    organizationId,
                ),
                eq(
                    organizationMembers.userId,
                    userId,
                ),
            ),
        });

    if (!member) {
        throw new Error(
            "You are not a member of this organization."
        );
    }

    //------------------------------------
    // Fetch products
    //------------------------------------

    return await db
        .select()
        .from(productCatalog)
        .where(
            eq(
                productCatalog.organizationId,
                organizationId,
            ),
        )
        .orderBy(
            asc(productCatalog.name),
        );
};