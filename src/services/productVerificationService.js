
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
import { productCatalog } from "../db/schema.ts";

////////////////////////////////////////////////////////////
//
// Verify Product
//
////////////////////////////////////////////////////////////



export async function canTransferProduct(
    userId,
    organizationId,
) {

    const member = await db.query.organizationMembers.findFirst({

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

    const organization =
        await db.query.organizations.findFirst({

            where: eq(
                organizations.id,
                organizationId,
            ),

        });

    if (organization.ownerId === userId) {

        return true;

    }


    if (member.role.permissions.includes("TRANSFER_PRODUCT",)) {
        return true;
    }

    throw new Error(
        "You don't have permission to transfer products."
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

    console.log("11111111111", verificationCode, sellerId, latitude, longitude, ipAddress, deviceInfo);
    // const product =
    //     await db.query.productItems.findFirst({

    //         where: eq(
    //             productItems.verificationCode,
    //             verificationCode,
    //         ),

    //         with: {

    //             product: true,

    //         },

    //     });


    const result = await db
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

    const product = result[0];

    console.log("1111112211111");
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
            "Product not found.",
        );

    }

    //------------------------------------------------------
    // Seller owns product?
    //------------------------------------------------------
    console.log("1111113311111");
    if (
        product.currentOwnerId !== sellerId
    ) {

        throw new Error(
            "You are not the current owner of this product.",
        );

    }

    //------------------------------------------------------
    // Existing Pending Transfer
    //------------------------------------------------------
    console.log("1111114411111");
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
    console.log("1111115511111");
    if (!transfer) {

        const [created] =
            await db.insert(productTransfers)

                .values({

                    productItemId:
                        product.id,

                    organizationId:
                        product.product.organizationId,

                    fromOwnerId:
                        sellerId,

                    transferredBy:
                        sellerId,

                    transferToken:
                        generateTransferToken(),

                    expiresAt:
                        generateExpiryTime(5),

                })

                .returning();

        transfer = created;

    }

    //------------------------------------------------------
    // Save Verification Scan
    //------------------------------------------------------
    console.log("1111166111111");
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
    console.log("1111177111111");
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
    console.log("1111188111111");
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