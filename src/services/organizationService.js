import {
    eq,
    count,
} from "drizzle-orm";

import { db } from "../db/index.js";

import {
    productCatalog,
} from "../db/schema/product_catalog.ts";

import {
    productItems,
} from "../db/schema/product_items.ts";

import {
    organizationMembers,
} from "../db/schema/organization_members.ts";

import {
    roles,
} from "../db/schema/roles.ts";

export async function getOrganizationDashboardSummary(
    organizationId,
) {

    //----------------------------------------
    // Products
    //----------------------------------------

    const [{ totalProducts }] =
        await db

            .select({

                totalProducts:
                    count(),

            })

            .from(productCatalog)

            .where(
                eq(
                    productCatalog.organizationId,
                    organizationId,
                ),
            );

    //----------------------------------------
    // Product Items
    //----------------------------------------

    const [{ totalProductItems }] =
        await db

            .select({

                totalProductItems:
                    count(),

            })

            .from(productItems)

            .innerJoin(

                productCatalog,

                eq(
                    productItems.productId,
                    productCatalog.id,
                ),

            )

            .where(

                eq(
                    productCatalog.organizationId,
                    organizationId,
                ),

            );

    //----------------------------------------
    // Employees
    //----------------------------------------

    const [{ totalEmployees }] =
        await db

            .select({

                totalEmployees:
                    count(),

            })

            .from(
                organizationMembers,
            )

            .where(

                eq(
                    organizationMembers.organizationId,
                    organizationId,
                ),

            );

    //----------------------------------------
    // Roles
    //----------------------------------------

    const [{ totalRoles }] =
        await db

            .select({

                totalRoles:
                    count(),

            })

            .from(
                roles,
            )

            .where(

                eq(
                    roles.organizationId,
                    organizationId,
                ),

            );

    //----------------------------------------

    return {

        products:
            Number(totalProducts),

        productItems:
            Number(totalProductItems),

        employees:
            Number(totalEmployees),

        roles:
            Number(totalRoles),

    };

}