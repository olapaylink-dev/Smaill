import { and,or, eq } from "drizzle-orm";

import { db } from "../db/index.js";

import {
    productTransfers,
} from "../db/schema/product_transfers.ts";

import {
    productItems,
} from "../db/schema/product_items.ts";

import {
    generateTransferToken,
    generateExpiryTime,
} from "../utils/transferToken.js";

import { sql } from "drizzle-orm";

import {
    productScans,
} from "../db/schema/product_scan_logs.ts";


////////////////////////////////////////////////////////////
//
// Create Transfer
//
////////////////////////////////////////////////////////////

export async function createTransfer({

    productItemId,

    organizationId,

    sellerId,

    salePrice,

    currency = "NGN",

    latitude,

    longitude,

    ipAddress,

    deviceInfo,

}) {

    //------------------------------------------------------
    // Find Product
    //------------------------------------------------------

    const product =
        await db.query.productItems.findFirst({

            where: eq(
                productItems.id,
                productItemId,
            ),

        });

    if (!product) {
        throw new Error(
            "Product not found. Transfer",
        );
    }

    //------------------------------------------------------
    // Seller must own product
    //------------------------------------------------------

    if (
        product.currentOwnerId !== sellerId
    ) {
        throw new Error(
            "Only the current owner can transfer this product.",
        );
    }

    //------------------------------------------------------
    // Existing pending transfer?
    //------------------------------------------------------

    const pendingTransfer =
        await db.query.productTransfers.findFirst({

            where: and(

                eq(
                    productTransfers.productItemId,
                    productItemId,
                ),

                eq(
                    productTransfers.status,
                    "PENDING",
                ),

            ),

        });

    if (pendingTransfer) {

        throw new Error(
            "This product already has an active transfer.",
        );

    }

    //------------------------------------------------------
    // Generate Token
    //------------------------------------------------------

    const transferToken =
        generateTransferToken();

    const expiresAt =
        generateExpiryTime(5);

    //------------------------------------------------------
    // Save
    //------------------------------------------------------

    const [transfer] =
        await db.insert(productTransfers)
            .values({

                productItemId,

                organizationId,

                fromOwnerId:
                    sellerId,

                transferredBy:
                    sellerId,

                salePrice,

                currency,

                transferToken,

                expiresAt,

                latitude,

                longitude,

                ipAddress,

                deviceInfo,

            })
            .returning();

    //------------------------------------------------------
    // Return
    //------------------------------------------------------

    return {

        success: true,

        transfer,

        qrPayload: {

            type: "PRODUCT_TRANSFER",

            token:
                transfer.transferToken,

            version: 1,

        },

    };

}


////////////////////////////////////////////////////////////
//
// Accept Transfer
//
////////////////////////////////////////////////////////////

export async function acceptTransfer({

    transferToken,

    buyerId,

    latitude,

    longitude,

    ipAddress,

    deviceInfo,

}) {

    //------------------------------------------------------
    // Find Transfer
    //------------------------------------------------------

    const transfer =
        await db.query.productTransfers.findFirst({

            where: eq(
                productTransfers.transferToken,
                transferToken,
            ),

        });

    if (!transfer) {
        throw new Error(
            "Transfer not found.",
        );
    }

    //------------------------------------------------------
    // Status
    //------------------------------------------------------

    if (
        transfer.status !== "PENDING"
    ) {
        throw new Error(
            "Transfer has already been completed.",
        );
    }

    //------------------------------------------------------
    // Expired
    //------------------------------------------------------

    if (
        new Date() >
        transfer.expiresAt
    ) {

        await db
            .update(productTransfers)
            .set({
                status: "EXPIRED",
            })
            .where(
                eq(
                    productTransfers.id,
                    transfer.id,
                ),
            );

        throw new Error(
            "Transfer token has expired.",
        );
    }

    //------------------------------------------------------
    // Buyer cannot be seller
    //------------------------------------------------------

    if (
        buyerId ===
        transfer.fromOwnerId
    ) {
        throw new Error(
            "You cannot transfer a product to yourself.",
        );
    }

    //------------------------------------------------------
    // Product
    //------------------------------------------------------

    const product =
        await db.query.productItems.findFirst({

            where: eq(
                productItems.id,
                transfer.productItemId,
            ),

        });

    if (!product) {
        throw new Error(
            "Product not found. Transfer",
        );
    }

    //------------------------------------------------------
    // Transaction
    //------------------------------------------------------

    await db.transaction(async (tx) => {

        //---------------------------------------------
        // Update Product Owner
        //---------------------------------------------

        await tx
            .update(productItems)
            .set({

                currentOwnerId:
                    buyerId,

                readyForTransfer:
                    false,

                hasBeenTransferred:
                    true,

            })
            .where(
                eq(
                    productItems.id,
                    product.id,
                ),
            );

        //---------------------------------------------
        // Complete Transfer
        //---------------------------------------------

        await tx
            .update(productTransfers)
            .set({

                toOwnerId:
                    buyerId,

                acceptedBy:
                    buyerId,

                status:
                    "COMPLETED",

                completedAt:
                    new Date(),

            })
            .where(
                eq(
                    productTransfers.id,
                    transfer.id,
                ),
            );

        //---------------------------------------------
        // Increase Scan Count
        //---------------------------------------------

        await tx
            .update(productItems)
            .set({

                totalScans:
                    sql`${productItems.totalScans} + 1`,

            })
            .where(
                eq(
                    productItems.id,
                    product.id,
                ),
            );

        //---------------------------------------------
        // Record Scan
        //---------------------------------------------

        await tx
            .insert(productScans)
            .values({

                productItemId:
                    product.id,

                scannedBy:
                    buyerId,

                scannedCode:
                    transfer.transferToken,

                result:
                    "GENUINE",

                source:
                    "CUSTOMER",

                latitude,

                longitude,

                ipAddress,

                deviceInfo,

                isOwnerAtScan:
                    true,

                notes:
                    "Ownership transferred successfully.",

            });

    });

    //------------------------------------------------------
    // Receipt
    //------------------------------------------------------

    return {

        success: true,

        message:
            "Ownership transferred successfully.",

        receipt: {

            transferId:
                transfer.id,

            productItemId:
                product.id,

            previousOwner:
                transfer.fromOwnerId,

            newOwner:
                buyerId,

            salePrice:
                transfer.salePrice,

            currency:
                transfer.currency,

            transferredAt:
                new Date(),

        },

    };

}

////////////////////////////////////////////////////////////
//
// Cancel Transfer
//
////////////////////////////////////////////////////////////

export async function cancelTransfer({

    transferId,

    userId,

}) {

    const transfer =
        await db.query.productTransfers.findFirst({

            where: eq(
                productTransfers.id,
                transferId,
            ),

        });

    if (!transfer) {
        throw new Error(
            "Transfer not found.",
        );
    }

    //------------------------------------------------------
    // Only creator can cancel
    //------------------------------------------------------

    if (
        transfer.transferredBy !== userId
    ) {
        throw new Error(
            "You cannot cancel this transfer.",
        );
    }

    //------------------------------------------------------

    if (
        transfer.status !== "PENDING"
    ) {
        throw new Error(
            "Transfer cannot be cancelled.",
        );
    }

    //------------------------------------------------------

    await db
        .update(productTransfers)
        .set({

            status: "CANCELLED",

            updatedAt: new Date(),

        })
        .where(
            eq(
                productTransfers.id,
                transferId,
            ),
        );

    //------------------------------------------------------
    // Product can be transferred again
    //------------------------------------------------------

    await db
        .update(productItems)
        .set({

            readyForTransfer: false,

        })
        .where(
            eq(
                productItems.id,
                transfer.productItemId,
            ),
        );

    return {

        success: true,

        message:
            "Transfer cancelled.",

    };

}

////////////////////////////////////////////////////////////
//
// Transfer History
//
////////////////////////////////////////////////////////////

export async function getTransferHistory(
    userId,
) {

    const history =
        await db.query.productTransfers.findMany({

            where: or(

                eq(
                    productTransfers.fromOwnerId,
                    userId,
                ),

                eq(
                    productTransfers.toOwnerId,
                    userId,
                ),

            ),

            with: {

                productItem: true,

            },

            orderBy: (table, { desc }) => [

                desc(
                    table.createdAt,
                ),

            ],

        });

    return history;

}

////////////////////////////////////////////////////////////
//
// Transfer Details
//
////////////////////////////////////////////////////////////

export async function getTransferDetails(
    transferId,
) {

    const transfer =
        await db.query.productTransfers.findFirst({

            where: eq(
                productTransfers.id,
                transferId,
            ),

            with: {

                productItem: true,

            },

        });

    if (!transfer) {

        throw new Error(
            "Transfer not found.",
        );

    }


     const receipt =
            await db.query.productTransfers.findFirst({

                where: eq(
                    productTransfers.id,
                    transfer.id, // completed transfer id
                ),

                with: {

                    //------------------------------------
                    // Previous Owner
                    //------------------------------------

                    fromOwner: {
                        columns: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                        },
                    },

                    //------------------------------------
                    // New Owner
                    //------------------------------------

                    toOwner: {
                        columns: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                        },
                    },

                    //------------------------------------
                    // Product Item
                    //------------------------------------

                    productItem: {

                        with: {

                            product: {

                                columns: {
                                    id: true,
                                    name: true,
                                    brand: true,
                                    imageUrl: true,
                                },

                            },

                        },

                    },

                },

            });


     if(receipt?.toOwner?.id){
        //console.log("==================================",receipt);
            const upd = await db.update(productItems)
                .set({

                    // currentOwnerId: buyerId,

                    hasBeenTransferred: true,

                    status: "SOLD",

                    updatedAt: new Date(),

                })
                .where(
                    eq(
                        productItems.id,
                        receipt.productItem.id,
                    ),
                );


           const res = await db.query.productItems.findFirst({
                where: eq(
                    productItems.id,
                    receipt.productItem.id, // completed transfer id
                ),
            })

            //console.log(res,"   dddddddddddd");
        }

        //console.log("==================================");

        return {

            id: receipt.id,

            status: receipt.status,

            salePrice: receipt.salePrice,

            currency: receipt.currency,

            receiptNumber: receipt.receiptNumber,

            completedAt: receipt.completedAt,

            //-----------------------------------------
            // Product
            //-----------------------------------------

            product: {

                id:
                    receipt.productItem.product.id,

                name:
                    receipt.productItem.product.name,

                brand:
                    receipt.productItem.product.brand,

                imageUrl:
                    receipt.productItem.product.imageUrl,

                serialNumber:
                    receipt.productItem.serialNumber,

                barcode:
                    receipt.productItem.barcode,

            },

            //-----------------------------------------
            // Previous Owner
            //-----------------------------------------

            previousOwner: {

                id:
                    receipt.fromOwner.id,

                name:
                    `${receipt.fromOwner.firstName} ${receipt.fromOwner.lastName}`,

                email:
                    receipt.fromOwner.email,

            },

            //-----------------------------------------
            // New Owner
            //-----------------------------------------

            newOwner: {

                id:
                    receipt?.toOwner?.id,

                name:
                    `${receipt?.toOwner?.firstName} ${receipt?.toOwner?.lastName}`,

                email:
                    receipt?.toOwner?.email,

            },

        };








    return transfer;

}


////////////////////////////////////////////////////////////
//
// Transfer is completed, update product Item status to SOLD and return transaction results
//
////////////////////////////////////////////////////////////

export async function updateTransferProductItemStatus(
    transferId,
) {

    console.log("    wwwwwwwwwwwwwwwwwwwwwwwwwwww  ",transferId);

    const transfer =
        await db.query.productTransfers.findFirst({

            where: eq(
                productTransfers.id,
                transferId,
            ),

            with: {

                productItem: true,

            },

        });

    if (!transfer) {

        throw new Error(
            "Transfer not found.",
        );

    }
console.log("    aaaaaaaaaaaaaaaazzzzzzzzzzzzzzzzzzz",transfer);

   const upd = await db.update(productItems)
        .set({

            // currentOwnerId: buyerId,

            hasBeenTransferred: true,

            status: "SOLD",

            updatedAt: new Date(),

        })
        .where(
            eq(
                productItems.id,
                transfer.productItemId.id,
            ),
        );

console.log(upd,"    zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz",transfer);
        

     const receipt =
            await db.query.productTransfers.findFirst({

                where: eq(
                    productTransfers.id,
                    transfer.id, // completed transfer id
                ),

                with: {

                    //------------------------------------
                    // Previous Owner
                    //------------------------------------

                    fromOwner: {
                        columns: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                        },
                    },

                    //------------------------------------
                    // New Owner
                    //------------------------------------

                    toOwner: {
                        columns: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                        },
                    },

                    //------------------------------------
                    // Product Item
                    //------------------------------------

                    productItem: {

                        with: {

                            product: {

                                columns: {
                                    id: true,
                                    name: true,
                                    brand: true,
                                    imageUrl: true,
                                },

                            },

                        },

                    },

                },

            });

        //console.log("==================================",receipt);

        return {

            id: receipt.id,

            status: receipt.status,

            salePrice: receipt.salePrice,

            currency: receipt.currency,

            receiptNumber: receipt.receiptNumber,

            completedAt: receipt.completedAt,

            //-----------------------------------------
            // Product
            //-----------------------------------------

            product: {

                id:
                    receipt.productItem.product.id,

                name:
                    receipt.productItem.product.name,

                brand:
                    receipt.productItem.product.brand,

                imageUrl:
                    receipt.productItem.product.imageUrl,

                serialNumber:
                    receipt.productItem.serialNumber,

                barcode:
                    receipt.productItem.barcode,

            },

            //-----------------------------------------
            // Previous Owner
            //-----------------------------------------

            previousOwner: {

                id:
                    receipt.fromOwner.id,

                name:
                    `${receipt.fromOwner.firstName} ${receipt.fromOwner.lastName}`,

                email:
                    receipt.fromOwner.email,

            },

            //-----------------------------------------
            // New Owner
            //-----------------------------------------

            newOwner: {

                id:
                    receipt?.toOwner?.id,

                name:
                    `${receipt?.toOwner?.firstName} ${receipt?.toOwner?.lastName}`,

                email:
                    receipt?.toOwner?.email,

            },

        };








    return transfer;

}


