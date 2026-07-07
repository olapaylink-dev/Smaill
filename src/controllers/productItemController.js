import { db } from "../db/index.js";
import { productItems } from "../db/schema/product_items.ts";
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

        const items = [];

        for (let i = 0; i < quantity; i++) {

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