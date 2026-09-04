
import { and, eq, gt } from "drizzle-orm";

import { db } from "../db/index.js";

import {
    productItems,
} from "../db/schema/product_items.ts";

import {
    productTransfers,
} from "../db/schema/product_transfers.ts";

import {
    productScans,
} from "../db/schema/product_scan_logs.ts";

import {
    buildTransferPayload,
    generateExpiryTime,
    generateTransferToken,
} from "../utils/transferToken.js";
import { organizationMembers, organizations, productCatalog } from "../db/schema.ts";
import { roles } from "../db/schema/roles.ts";

////////////////////////////////////////////////////////////
//
// Verify Product
//
////////////////////////////////////////////////////////////

/////

// export async function canTransferProduct(
//     userId,
//     organizationId,
// ) {

//     const member = await db.query.organizationMembers.findFirst({

//         where: and(

//             eq(
//                 organizationMembers.organizationId,
//                 organizationId,
//             ),

//             eq(
//                 organizationMembers.userId,
//                 userId,
//             ),

//             eq(
//                 organizationMembers.status,
//                 "ACTIVE",
//             ),

//         ),

//         with: {

//             role: true,

//         },

//     });

//     if (!member) {

//         throw new Error(
//             "You are not a member of this organization.",
//         );

//     }

//     const organization =
//         await db.query.organizations.findFirst({

//             where: eq(
//                 organizations.id,
//                 organizationId,
//             ),

//         });

//     if (organization.ownerId === userId) {

//         return true;

//     }


//     // if (member.role.permissions.includes("TRANSFER_PRODUCT",)) {
//     //     return true;
//     // }

//     console.log(member.role.permissions);

//     if (member.role.permissions.includes("product_items.transfer")) {
//        return true;
//     }

//     throw new Error(
//         "You don't have permission to transfer products."
//     );

// }



export async function canTransferProduct(
    userId,
    organizationId,
) {
    //--------------------------------------------------
    // Check organization owner
    //--------------------------------------------------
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

    if (organization.ownerId === userId) {
        return true;
    }

    //--------------------------------------------------
    // Check active membership
    //--------------------------------------------------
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
                eq(
                    organizationMembers.status,
                    "ACTIVE",
                ),
            ),
            with: {
                role: true,
            },
        });

    if (!member) {
        throw new Error(
            "You are not a member of this organization.",
        );
    }

    //--------------------------------------------------
    // Role permission
    //--------------------------------------------------
    const permissions = member.role?.permissions ?? [];

    if (
        permissions.includes(
            "product_items.transfer",
        )
    ) {
        return true;
    }

    throw new Error(
        "You do not have permission to transfer products.",
    );
}


export async function verifyProduct({

    verificationCode,

    sellerId,

    latitude,

    longitude,

    ipAddress,

    deviceInfo,

}) {

    //------------------------------------------------------
    // Find Product
    //------------------------------------------------------

    const resultt = await db
        .select({
            //---------------------------------
            // Product Item
            //---------------------------------

            id: productItems.id,

            productId: productItems.productId,

            currentOwnerId: productItems.currentOwnerId,

            serialNumber: productItems.serialNumber,

            verificationCode:
                productItems.verificationCode,

            status: productItems.status,

            totalScans:
                productItems.totalScans,

            manufacturedAt:
                productItems.manufacturedAt,

            expiresAt:
                productItems.expiresAt,

            //---------------------------------
            // Catalog
            //---------------------------------

            product: productCatalog,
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
                productItems.verificationCode,
                verificationCode,
            ),
        )

        .limit(1);

    const product = resultt[0];

    //console.log("11111122222211111");
    if (!product) {

        await db.insert(productScans).values({

            scannedCode:
                verificationCode,

            scannedBy:
                sellerId,

            result:
                "NOT_FOUND",

            source:
                "RETAILER",

            latitude,

            longitude,

            ipAddress,

            deviceInfo,

        });

        throw new Error(
            "Product not found. verification",
        );

    }

//    await canTransferProduct(

//         sellerId,
//         product.product.organizationId,

//     );



    await canTransferProduct(
        sellerId,
        product.product.organizationId,
    );

    //------------------------------------------------------
    // Existing Pending Transfer
    //------------------------------------------------------
    //console.log("1111114411111");
    let transfer =
        await db.query.productTransfers.findFirst({

            where: and(

                eq(
                    productTransfers.productItemId,
                    product.id,
                ),

                eq(
                    productTransfers.status,
                    "PENDING",
                ),

                gt(
                    productTransfers.expiresAt,
                    new Date(),
                ),

            ),

        });

    //------------------------------------------------------
    // Create if none exists
    //------------------------------------------------------
    //console.log("1111115511111");
    if (!transfer) {

        const [created] =
            await db.insert(productTransfers)

                .values({

                    productItemId:
                        product.id,

                    organizationId:
                        product.product.organizationId,

                    // fromOwnerId:
                    //     sellerId,

                    fromOwnerId: product.currentOwnerId,

                    transferredBy:
                        sellerId,

                    transferToken:
                        generateTransferToken(),

                    expiresAt:
                        generateExpiryTime(5),  //change back to 5 , 

                })

                .returning();

        transfer = created;

    }

    //------------------------------------------------------
    // Save Verification Scan
    //------------------------------------------------------
    //console.log("1111166111111");
    await db.insert(productScans)

        .values({

            productItemId:
                product.id,

            scannedBy:
                sellerId,

            scannedCode:
                verificationCode,

            result:
                "GENUINE",

            source:
                "RETAILER",

            latitude,

            longitude,

            ipAddress,

            deviceInfo,

            isOwnerAtScan:
                true,

        });

    //------------------------------------------------------
    // Increase Scan Count
    //------------------------------------------------------
    //console.log("1111177111111");
    await db.update(productItems)

        .set({

            totalScans:
                product.totalScans + 1,

        })

        .where(
            eq(
                productItems.id,
                product.id,
            ),
        );

    //------------------------------------------------------
    // Return
    //------------------------------------------------------
    //console.log("1111188111111");
    return {

        verified: true,

        product,

        transfer: {

            id:
                transfer.id,

            token:
                transfer.transferToken,

            expiresAt:
                transfer.expiresAt,

            payload:
                buildTransferPayload(
                    transfer.transferToken,
                ),

        },

    };

}


export async function verifyProductItem({
    verificationCode,
    scannerId,
    latitude,
    longitude,
    ipAddress,
    deviceInfo,
}) {
    //------------------------------------------------------
    // Find Product
    //------------------------------------------------------

    const result = await db
        .select({
            id: productItems.id,
            productId: productItems.productId,
            currentOwnerId: productItems.currentOwnerId,
            serialNumber: productItems.serialNumber,
            verificationCode: productItems.verificationCode,
            status: productItems.status,
            totalScans: productItems.totalScans,
            manufacturedAt: productItems.manufacturedAt,
            expiresAt: productItems.expiresAt,

            product: productCatalog,
        })
        .from(productItems)
        .leftJoin(
            productCatalog,
            eq(productItems.productId, productCatalog.id)
        )
        .where(
            eq(
                productItems.verificationCode,
                verificationCode
            )
        )
        .limit(1);

    const product = result[0];

    //------------------------------------------------------
    // Product Not Found
    //------------------------------------------------------

    if (!product) {
        await db.insert(productScans).values({
            scannedCode: verificationCode,
            scannedBy: scannerId ?? null,
            result: "NOT_FOUND",
            source: "RETAILER",
            latitude,
            longitude,
            ipAddress,
            deviceInfo,
        });

        throw new Error("Product not found.");
    }

    //------------------------------------------------------
    // Save Verification Scan
    //------------------------------------------------------

    await db.insert(productScans).values({
        productItemId: product.id,
        scannedBy: scannerId ?? null,
        scannedCode: verificationCode,
        result: "GENUINE",
        source: "RETAILER",
        latitude,
        longitude,
        ipAddress,
        deviceInfo,

        isOwnerAtScan:
            scannerId != null &&
            scannerId === product.currentOwnerId,
    });

    //------------------------------------------------------
    // Increase Scan Count
    //------------------------------------------------------

    await db
        .update(productItems)
        .set({
            totalScans: product.totalScans + 1,
        })
        .where(eq(productItems.id, product.id));

    //------------------------------------------------------
    // Return
    //------------------------------------------------------

    return {
        verified: true,
        product,
    };
}