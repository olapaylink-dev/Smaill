import {

    createTransfer as createTransferService,

    acceptTransfer as acceptTransferService,

    cancelTransfer as cancelTransferService,

    getTransferHistory as getTransferHistoryService,

    getTransferDetails as getTransferDetailsService,
    updateTransferProductItemStatus,

} from "../services/productTransferService.js";

import { db } from "../db/index.js";
import { eq, or, desc } from "drizzle-orm";
import { productTransfers } from "../db/schema/product_transfers.ts";
import { productItems } from "../db/schema/product_items.ts";
import { productCatalog } from "../db/schema/product_catalog.ts";
import { users } from "../db/schema/users.ts";



///////////////////////////////////////////////////////////
//
// My Transfer History
//
///////////////////////////////////////////////////////////

////////////////////////////////////////////////////////////
//
// Create Transfer
//
////////////////////////////////////////////////////////////

export async function createTransfer(
    req,
    res,
) {

    try {

        const {

            productItemId,

            salePrice,

            currency,

            latitude,

            longitude,

            ipAddress,

            deviceInfo,

        } = req.body;

        const transfer =
            await createTransferService({

                productItemId,

                organizationId:
                    req.user.organizationId,

                sellerId:
                    req.user.id,

                salePrice,

                currency,

                latitude,

                longitude,

                ipAddress,

                deviceInfo,

            });

        return res.status(201).json({
            success: true,
            data: transfer,
        });

    } catch (e) {

        return res.status(400).json({

            success: false,

            message: e.message,

        });

    }

}

////////////////////////////////////////////////////////////
//
// Accept Transfer
//
////////////////////////////////////////////////////////////

// export async function acceptTransfer(
//     req,
//     res,
// ) {

//     try {

//         const {

//             transferToken,

//             latitude,

//             longitude,

//             ipAddress,

//             deviceInfo,

//         } = req.body;

//         const result =
//             await acceptTransferService({

//                 transferToken,

//                 buyerId:
//                     req.user.id,

//                 latitude,

//                 longitude,

//                 ipAddress,

//                 deviceInfo,

//             });

//         return res.json({

//             success: true,

//             data: result,

//         });

//     } catch (e) {

//         return res.status(400).json({

//             success: false,

//             message: e.message,

//         });

//     }

// }

////////////////////////////////////////////////////////////
//
// Cancel Transfer
//
////////////////////////////////////////////////////////////

export async function cancelTransfer(
    req,
    res,
) {

    try {

        const result =
            await cancelTransferService({

                transferId:
                    req.params.transferId,

                userId:
                    req.user.id,

            });

        return res.json({

            success: true,

            data: result,

        });

    } catch (e) {

        return res.status(400).json({

            success: false,

            message: e.message,

        });

    }

}

////////////////////////////////////////////////////////////
//
// History
//
////////////////////////////////////////////////////////////

// export async function getTransferHistory(
//     req,
//     res,
// ) {

//     try {

//         const history =
//             await getTransferHistoryService(
//                 req.user.id,
//             );

//         return res.json({

//             success: true,

//             data: history,

//         });

//     } catch (e) {

//         return res.status(500).json({

//             success: false,

//             message: e.message,

//         });

//     }

// }

////////////////////////////////////////////////////////////
//
// Details
//
////////////////////////////////////////////////////////////

export async function getTransferDetails(
    req,
    res,
) {

    try {

        const transfer =
            await getTransferDetailsService(
                req.params.transferId,
            );

        return res.json({

            success: true,

            data: transfer,

        });

    } catch (e) {

        return res.status(404).json({

            success: false,

            message: e.message,

        });

    }

}

export async function updateTransferDetails(
    req,
    res,
) {

    const {transferId} = req.body;

    try {

        const transfer =
            await updateTransferProductItemStatus(
                transferId,
            );

        return res.json({

            success: true,

            data: transfer,

        });

    } catch (e) {

        return res.status(404).json({

            success: false,

            message: e.message,

        });

    }

}


////////////////////////////////////////////////////////////
//
// Buyer scans Transfer QR
//
////////////////////////////////////////////////////////////

export const acceptTransfer = async (req, res) => {

   // console.log("Accepting transfer");

    try {

        const {

            transferToken,

            latitude,

            longitude,

            ipAddress,

            deviceInfo,

        } = req.body;

        //console.log("111111aaaaaaa  ", req.body);
        if (!transferToken) {

            //console.log("111111bbbbbbbb");
            return res.status(400).json({

                success: false,

                message:
                    "Transfer token is required.",

            });

        }
        //console.log("111111");
        const result =
            await acceptTransferService({

                transferToken,

                buyerId:
                    req.user.id,

                latitude,

                longitude,

                ipAddress,

                deviceInfo,

            });

        //console.log("222222");
        return res.json({

            success: true,

            message:
                "Ownership transferred successfully.",
            data: result,

        });

    }

    catch (e) {

       // console.log("3333  ", e);
        return res.status(400).json({

            success: false,

            message: e.message,

        });

    }

};



///////////////////////////////////////////////////////////
//
// Get Transfer
//
///////////////////////////////////////////////////////////

export const getTransfer = async (req, res) => {

    try {

        const { id } = req.params;

        const transfer =
            await db.query.productTransfers.findFirst({

                where: eq(
                    productTransfers.id,
                    id,
                ),

                with: {
                    fromOwner: true,
                    toOwner: true,
                    transferredBy: true,
                    productItem: {
                        with: {
                            product: true,
                        },
                    },
                },
            });

        if (!transfer) {

            return res.status(404).json({

                success: false,

                message: "Transfer not found.",

            });

        }

        //console.log(transfer);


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

        //console.log("==================================");

        if(receipt?.toOwner?.id){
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
        }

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
                    "${receipt.fromOwner.firstName} ${receipt.fromOwner.lastName}",

                email:
                    receipt.fromOwner.email,

            },

            //-----------------------------------------
            // New Owner
            //-----------------------------------------

            newOwner: {

                id:
                    receipt.toOwner.id,

                name:
                    "${receipt.toOwner.firstName} ${receipt.toOwner.lastName}",

                email:
                    receipt.toOwner.email,

            },

        };











        // return res.json({

        //     success: true,

        //     data: transfer,

        // });

    }

    catch (e) {

        return res.status(500).json({

            success: false,

            message: e.message,

        });

    }

};


export const getTransferHistory = async (
    req,
    res,
) => {

    try {

        const history =
            await db
                .select({

                    //-----------------------------------
                    // Transfer
                    //-----------------------------------

                    id: productTransfers.id,

                    status:
                        productTransfers.status,

                    salePrice:
                        productTransfers.salePrice,

                    currency:
                        productTransfers.currency,

                    receiptNumber:
                        productTransfers.receiptNumber,

                    completedAt:
                        productTransfers.completedAt,

                    createdAt:
                        productTransfers.createdAt,

                    //-----------------------------------
                    // Product
                    //-----------------------------------

                    productItemId:
                        productItems.id,

                    serialNumber:
                        productItems.serialNumber,

                    barcode:
                        productItems.barcode,

                    //-----------------------------------
                    // Catalog
                    //-----------------------------------

                    productName:
                        productCatalog.name,

                    brand:
                        productCatalog.brand,

                    imageUrl:
                        productCatalog.imageUrl,

                    //-----------------------------------
                    // Seller
                    //-----------------------------------

                    sellerFirstName:
                        users.firstName,

                    sellerLastName:
                        users.lastName,

                })

                .from(productTransfers)

                .leftJoin(
                    productItems,
                    eq(
                        productTransfers.productItemId,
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

                .leftJoin(
                    users,
                    eq(
                        productTransfers.fromOwnerId,
                        users.id,
                    ),
                )

                .where(

                    or(

                        eq(
                            productTransfers.fromOwnerId,
                            req.user.id,
                        ),

                        eq(
                            productTransfers.toOwnerId,
                            req.user.id,
                        ),

                    ),

                )

                .orderBy(
                    desc(
                        productTransfers.createdAt,
                    ),
                );

        return res.json({

            success: true,

            data: history,

        });

    }

    catch (e) {

        return res.status(500).json({

            success: false,

            message: e.message,

        });

    }

};