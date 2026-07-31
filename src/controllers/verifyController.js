import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";
import jwt from "jsonwebtoken";

import { db } from "../db/index.js";
import { users } from "../db/schema.ts";
import { verifyProduct, verifyProductItem } from "../services/productVerificationService.js";

// export const verify = async (req, res) => {
//   try {
//     //console.log(req.body,"  =====================");
//     const { verificationCode, ipAddress, latitude, longitude, deviceInfo } = req.body;
//     if (!verificationCode) {
//         return res.status(400).json({
//             success: false,
//             message: "Verification code is required"
//         });
//     }

//     const product = await db.query.productItems.findFirst({
//         where: eq(
//             productItems.verificationCode,
//             verificationCode
//         ),
//         with: {
//             product: true,
//             currentOwner: {
//                 columns: {
//                     id: true,
//                     firstName: true,
//                     lastName: true
//                 }
//             }
//         }
//     });

//     await db.insert(productScans).values({
//         scannedCode: verificationCode,
//         result: "NOT_FOUND",
//         source: "CUSTOMER",
//         ipAddress,
//         latitude,
//         longitude,
//         deviceInfo
//     });

//     let result = "GENUINE";

//     if(product.status === "RECALLED")
//         result = "RECALLED";

//     if(product.status === "BLOCKED")
//         result = "BLOCKED";

//     if(product.status === "EXPIRED")
//         result = "EXPIRED";

//     return res.status(404).json({
//         success: false,
//         message: "Invalid product"
//     });

//     await db.insert(productScans).values({
//         productItemId: product.id,
//         scannedBy: req.user?.id,
//         scannedCode: verificationCode,
//         result,
//         source: "CUSTOMER",
//         latitude,
//         longitude,
//         ipAddress,
//         deviceInfo,
//         isOwnerAtScan:
//             req.user?.id === product.currentOwnerId
//     });

//     await db.update(productItems)
//     .set({
//         totalScans: sql`${productItems.totalScans} + 1`
//     })
//     .where(eq(productItems.id, product.id));

//     return res.json({

//         success: true,

//         message: "Product verified",

//         data: {
//             id: product.id,
//             productName: product.product.name,
//             brand: product.product.brand,
//             serialNumber: product.serialNumber,
//             owner: product.currentOwner,
//             manufacturedAt: product.manufacturedAt,
//             expiresAt: product.expiresAt,
//             status: product.status,
//             scanResult: result
//         }
//     });

//   } catch (err) {
//    // console.error(err);

//     res.status(500).json({
//       error: "Something went wrong",
//     });
//   }
// };



export const verify = async (req, res) => {

    try {

        const {
            verificationCode,
            ipAddress,
            latitude,
            longitude,
            deviceInfo,
        } = req.body;

        console.log(req.body,"    zzzzzzzzzzzzzzzzzzzzzzzz   ",req.user.id);

        if (!verificationCode) {

            return res.status(400).json({
                success: false,
                message: "Verification code is required",
            });

        }

        const result = await verifyProduct({

            verificationCode,

            sellerId: req.user.id,

            ipAddress,

            latitude,

            longitude,

            deviceInfo,

        });

        return res.status(200).json({

            success: true,

            message: "Product verified.",

            data: result,

        });

    } catch (e) {

        console.log(e);
        return res.status(400).json({

            success: false,

            message: e.message,

        });

    }

};


export const verifyProductItm = async (req, res) => {

    try {

        const {
            verificationCode,
            ipAddress,
            latitude,
            longitude,
            deviceInfo,
        } = req.body;

        console.log(req.body,"    zzzzzzzzzzzzzzzzzzzzzzzz   ");

        if (!verificationCode) {

            return res.status(400).json({
                success: false,
                message: "Verification code is required",
            });

        }

        const result = await verifyProductItem({

            verificationCode,

            sellerId: req.user.id,

            ipAddress,

            latitude,

            longitude,

            deviceInfo,

        });

        return res.status(200).json({

            success: true,

            message: "Product verified.",

            data: result,

        });

    } catch (e) {

        console.log(e);
        return res.status(400).json({

            success: false,

            message: e.message,

        });

    }

};