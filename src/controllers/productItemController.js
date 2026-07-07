import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { productItems } from "../db/schema/product_items.ts";
import { productCatalog } from "../db/schema/product_catalog.ts";
import { generateEAN13 } from "../utils/barcode.js";
import { generateBatchNumber } from "../utils/generateBatchNumber.js";
import { generateSerialNumber } from "../utils/generateSerialNumber.js";
import { generateVerificationCode } from "../utils/generateVerificationCode.js";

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

    console.error(err);

    return res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};