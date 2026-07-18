// import { desc, eq } from "drizzle-orm";

// import { db } from "../db/index.js";

// import { productScans as productScanLogs } from "../db/schema/product_scan_logs.ts";
// import { productCatalog } from "../db/schema/product_catalog.ts";
// import { productItems } from "../db/schema/product_items.ts";

// export async function fetchRecentScans(userId) {

//     console.log("Fetcheing recent");
//     return await db
//         .select({

//             id: productScanLogs.id,

//             scannedAt:
//                 productScanLogs.createdAt,

//             //--------------------------------
//             // Product
//             //--------------------------------

//             productName:
//                 productCatalog.name,

//             brand:
//                 productCatalog.brand,

//             imageUrl:
//                 productCatalog.imageUrl,

//             //--------------------------------
//             // Item
//             //--------------------------------

//             serialNumber:
//                 productItems.serialNumber,

//             barcode:
//                 productItems.barcode,

//             //--------------------------------
//             // Scan
//             //--------------------------------

//             status:
//                 productScanLogs.status,

//             location:
//                 productScanLogs.location,

//         })

//         .from(productScanLogs)

//         .leftJoin(
//             productItems,
//             eq(
//                 productScanLogs.productItemId,
//                 productItems.id,
//             ),
//         )

//         .leftJoin(
//             productCatalog,
//             eq(
//                 productItems.productId,
//                 productCatalog.id,
//             ),
//         )

//         .where(
//             eq(
//                 productScanLogs.scannedBy,
//                 userId,
//             ),
//         )

//         .orderBy(
//             desc(
//                 productScanLogs.createdAt,
//             ),
//         )

//         .limit(20);
// }






import { desc, eq } from "drizzle-orm";

import { db } from "../db/index.js";
import { productScans } from "../db/schema.js";

export async function fetchRecentScans(userId) {

    return await db.query.productScans.findMany({

        where: eq(
            productScans.scannedBy,
            userId,
        ),

        with: {

            productItem: {

                with: {

                    product: true,

                },

            },

        },

        orderBy: (scan, { desc }) => [
            desc(scan.scannedAt),
        ],

        limit: 20,

    });

}