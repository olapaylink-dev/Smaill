import {
    and,
    desc,
    eq,
    ilike,
    or,
    sql,
} from "drizzle-orm";

import { db } from "../db/index.js";

import {
    productScans,
} from "../db/schema/product_scan_logs.ts";

import {
    productItems,
} from "../db/schema/product_items.ts";

import {
    productCatalog,
} from "../db/schema/product_catalog.ts";

export async function fetchRecentScansHistory({

    userId,

    page,

    limit,

    search,

}) {

    const offset = (page - 1) * limit;

    //---------------------------------------------------
    // WHERE
    //---------------------------------------------------

    let where = eq(
        productScans.scannedBy,
        userId,
    );

    if (search.trim()) {

        where = and(

            where,

            or(

                ilike(
                    productCatalog.name,
                    `%${search}%`,
                ),

                ilike(
                    productCatalog.brand,
                    `%${search}%`,
                ),

                ilike(
                    productItems.serialNumber,
                    `%${search}%`,
                ),

                ilike(
                    productItems.barcode,
                    `%${search}%`,
                ),

            ),

        );

    }

    //---------------------------------------------------
    // DATA
    //---------------------------------------------------

    const scans = await db

        .select({

            id: productScans.id,

            scannedAt:
                productScans.scannedAt,

            result:
                productScans.result,

            //------------------------------------
            // Product
            //------------------------------------

            productName:
                productCatalog.name,

            brand:
                productCatalog.brand,

            imageUrl:
                productCatalog.imageUrl,

            //------------------------------------
            // Item
            //------------------------------------

            serialNumber:
                productItems.serialNumber,

            barcode:
                productItems.barcode,

            verificationCode:
                productItems.verificationCode,

            status:
                productItems.status,

        })

        .from(productScans)

        .leftJoin(

            productItems,

            eq(
                productScans.productItemId,
                productItems.id,
            ),

        )

        .leftJoin(

            productCatalog,

            eq(
                productItems.productId,
                productCatalog.id,
            ),

        )

        .where(where)

        .orderBy(
            desc(productScans.scannedAt),
        )

        .limit(limit)

        .offset(offset);

    //---------------------------------------------------
    // TOTAL
    //---------------------------------------------------

    const [{ count }] = await db

        .select({

            count: sql`count(*)`,

        })

        .from(productScans)

        .leftJoin(

            productItems,

            eq(
                productScans.productItemId,
                productItems.id,
            ),

        )

        .leftJoin(

            productCatalog,

            eq(
                productItems.productId,
                productCatalog.id,
            ),

        )

        .where(where);

    return {

        data: scans,

        pagination: {

            page,

            limit,

            total: Number(count),

            totalPages: Math.ceil(
                Number(count) / limit,
            ),

        },

    };

}