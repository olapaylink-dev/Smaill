import { desc, eq, sql } from "drizzle-orm";
import { db } from "../db/index.js";
import { users } from "../db/schema/users.ts";
import { productItems } from "../db/schema/product_items.ts";
import { productCatalog } from "../db/schema/product_catalog.ts";
import { generateEAN13 } from "../utils/barcode.js";
import { generateBatchNumber } from "../utils/generateBatchNumber.js";
import { generateSerialNumber } from "../utils/generateSerialNumber.js";
import { generateVerificationCode } from "../utils/generateVerificationCode.js";
import { fetchRecentScans } from "../services/fetchRecentScans.js";

export const createProductItem = async (req, res) => {
  try {
    const {
      sku,
      productId,
      manufacturedAt,
      expiresAt,
      currentOwnerId,
      status,
      quantity
    } = req.body;
    

    //--------------------------------------------
    // Validation
    //--------------------------------------------

    const batchNumber = generateBatchNumber(1);

      await db.transaction(async (tx) => {

         // Get current product
        const product = await tx.query.productCatalog.findFirst({
          where: eq(productCatalog.id, productId),
        });

        const start = product.lastSerialNumber + 1;
        const end = start + quantity - 1;

        const items = [];

        for (let i = start; i <= end; i++) {

            const barcode = await generateEAN13(tx);

            items.push({
                productId,
                serialNumber: generateSerialNumber(sku,i + 1),
                verificationCode: generateVerificationCode(),
                barcode,
                batchNumber,
                manufacturedAt: manufacturedAt
                    ? new Date(manufacturedAt)
                    : null,
                expiresAt: expiresAt
                    ? new Date(expiresAt)
                    : null,
                currentOwnerId,
                status: status ?? "AVAILABLE",
            });
        }

        await tx
            .insert(productItems)
            .values(items);

        await tx
          .update(productCatalog)
          .set({
            lastSerialNumber: end,
          })
          .where(eq(productCatalog.id, productId));

    });

    return res.status(200).json({
      success: true,
      message: "Product item created successfully.",
      // data: item,
    });

  } catch (err) {

//console.error(err);

    return res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};

// export const getProductItems = async (

//   req,
//   res,
// ) => {
//   try {
//     const {
//       productId,
//       page = 1,
//       limit = 20,
//       search = "",
//     } = req.query;

//     if (!productId) {
//       return res.status(400).json({
//         message: "productId is required.",
//       });
//     }

//     const offset =
//       (Number(page) - 1) * Number(limit);

//     //-----------------------------------------
//     // Build WHERE clause
//     //-----------------------------------------

//     console.log(req.query);
//     console.log("=========================")

//     const conditions = [
//       eq(productItems.productId, productId),
//     ];

//     if (search.trim() !== "") {
//       conditions.push(
//         ilike(
//           productItems.serialNumber,
//           `%${search}%`,
//         ),
//       );
//     }

//     //-----------------------------------------
//     // Query
//     //-----------------------------------------

//     const items = await db
//       .select({
//         id: productItems.id,

//         serialNumber:
//           productItems.serialNumber,

//         barcode: productItems.barcode,

//         verificationCode:
//           productItems.verificationCode,

//         batchNumber:
//           productItems.batchNumber,

//         manufacturedAt:
//           productItems.manufacturedAt,

//         expiresAt:
//           productItems.expiresAt,

//         firstActivatedAt:
//           productItems.firstActivatedAt,

//         status: productItems.status,

//         totalScans:
//           productItems.totalScans,

//         hasBeenTransferred:
//           productItems.hasBeenTransferred,

//         createdAt:
//           productItems.createdAt,

//         productName:
//           productCatalog.name,

//         imageUrl:
//           productCatalog.imageUrl,
//       })
//       .from(productItems)
//       .leftJoin(
//         productCatalog,
//         eq(
//           productItems.productId,
//           productCatalog.id,
//         ),
//       )
//       .where(and(...conditions))
//       .orderBy(
//         desc(productItems.createdAt),
//       )
//       .limit(Number(limit))
//       .offset(offset);

//     //-----------------------------------------
//     // Total count
//     //-----------------------------------------

//     const [{ count }] = await db
//       .select({
//         count: sql`count(*)`,
//       })
//       .from(productItems)
//       .where(and(...conditions));

//     return res.status(200).json({
//       message:
//         "Product items loaded successfully.",

//       data: items,

//       pagination: {
//         page: Number(page),

//         limit: Number(limit),

//         total: Number(count),

//         totalPages: Math.ceil(
//           Number(count) / Number(limit),
//         ),
//       },
//     });
//   } catch (error) {
//     console.error(error);

//     return res.status(500).json({
//       message:
//         "Unable to fetch product items.",
//     });
//   }
// };

export const getProductItems = async (
  req,
  res,
) => {
  try {
    const {
      productId,
      page = 1,
      limit = 20,
      search = "",
    } = req.query;

  //  console.log("11111111",req.query);

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "productId is required.",
      });
    }

    const offset =
      (Number(page) - 1) * Number(limit);

    //---------------------------------------
    // Build where clause
    //---------------------------------------

    let whereClause = eq(
      productItems.productId,
      productId,
    );

    if (search.trim()) {
      whereClause = and(
        whereClause,
        sql`(
            ${productItems.serialNumber} ILIKE ${`%${search}%`}
            OR
            ${productItems.batchNumber} ILIKE ${`%${search}%`}
            OR
            ${productItems.barcode} ILIKE ${`%${search}%`}
        )`,
      );
    }

    //---------------------------------------
    // Query
    //---------------------------------------
//console.log("222222");
    const items = await db
      .select({
        id: productItems.id,
        productId: productItems.productId,
        serialNumber:
          productItems.serialNumber,
        verificationCode:
          productItems.verificationCode,
        barcode: productItems.barcode,
        batchNumber:
          productItems.batchNumber,
        currentOwnerId: productItems.currentOwnerId,
        currentOwnerFirstName: users.firstName,
        currentOwnerLastName: users.lastName,
        currentOwnerEmail: users.email,
       // currentOwnerName: users.fullName,
        status: productItems.status,
        manufacturedAt:
          productItems.manufacturedAt,
        expiresAt:
          productItems.expiresAt,
        createdAt:
          productItems.createdAt,
        updatedAt:
          productItems.updatedAt,
        totalScans:
          productItems.totalScans,
      })
      .from(productItems)
      .leftJoin(
        users,
        eq(
          productItems.currentOwnerId,
          users.id,
        ),
      )
      .where(whereClause)
      .orderBy(
        desc(productItems.createdAt),
      )
      .limit(Number(limit))
      .offset(offset);

    //---------------------------------------
    // Total Count
    //---------------------------------------

   // console.log("333333");

    const [{ count }] = await db
      .select({
        count: sql`count(*)`,
      })
      .from(productItems)
      .where(whereClause);
//console.log("44444444");
    return res.json({
      success: true,
      data: items,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: Number(count),
        totalPages: Math.ceil(
          Number(count) / Number(limit),
        ),
      },
    });
  } catch (error) {
   // console.error(error);

    return res.status(500).json({
      success: false,
      message:
        "Unable to load product items.",
    });
  }
};


export async function getRecentScans(
    req,
    res,
) {
    try {

        const scans =
            await fetchRecentScans(
                req.user.id,
            );

        //console.log(scans);
        //console.log("000000000000000");

        res.json({
            success: true,
            data: scans,
        });

    } catch (e) {

        console.error(e);

        res.status(500).json({
            success: false,
            message: e.message,
        });

    }
}