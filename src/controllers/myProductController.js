import { eq, desc } from "drizzle-orm";

import { db } from "../db/index.js";

import { productItems } from "../db/schema/product_items.ts";
import { productCatalog } from "../db/schema/product_catalog.ts";

export const getMyProducts = async (
    req,
    res,
) => {

    try {

        const products =
            await db

                .select({

                    //---------------------------------
                    // Item
                    //---------------------------------

                    id: productItems.id,

                    serialNumber:
                        productItems.serialNumber,

                    barcode:
                        productItems.barcode,

                    manufacturedAt:
                        productItems.manufacturedAt,

                    expiresAt:
                        productItems.expiresAt,

                    totalScans:
                        productItems.totalScans,

                    status:
                        productItems.status,

                    //---------------------------------
                    // Catalog
                    //---------------------------------

                    productName:
                        productCatalog.name,

                    brand:
                        productCatalog.brand,

                    category:
                        productCatalog.category,

                    imageUrl:
                        productCatalog.imageUrl,

                })

                .from(productItems)

                .leftJoin(

                    productCatalog,

                    eq(
                        productItems.productId,
                        productCatalog.id,
                    ),

                )

                .where(

                    eq(
                        productItems.currentOwnerId,
                        req.user.id,
                    ),

                )

                .orderBy(

                    desc(
                        productItems.updatedAt,
                    ),

                );

        return res.json({

            success: true,

            data: products,

        });

    }

    catch (e) {

        return res.status(500).json({

            success: false,

            message: e.message,

        });

    }

};