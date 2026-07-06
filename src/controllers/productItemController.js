import { db } from "../db/index.js";
import { productItems } from "../db/schema/product_items.js";

export const createProductItem = async (req, res) => {
  try {
    const {
      productId,
      serialNumber,
      verificationCode,
      batchNumber,
      manufacturedAt,
      expiresAt,
      currentOwnerId,
      status,
    } = req.body;

    //--------------------------------------------
    // Validation
    //--------------------------------------------

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product is required.",
      });
    }

    if (!serialNumber) {
      return res.status(400).json({
        success: false,
        message: "Serial number is required.",
      });
    }

    if (!verificationCode) {
      return res.status(400).json({
        success: false,
        message: "Verification code is required.",
      });
    }

    //--------------------------------------------
    // Insert
    //--------------------------------------------

    const [item] = await db
      .insert(productItems)
      .values({
        productId,
        serialNumber,
        verificationCode,
        batchNumber,
        manufacturedAt: manufacturedAt
            ? new Date(manufacturedAt)
            : null,
        expiresAt: expiresAt
            ? new Date(expiresAt)
            : null,
        currentOwnerId: currentOwnerId || null,
        status: status || "AVAILABLE",
      })
      .returning();

    return res.status(201).json({
      success: true,
      message: "Product item created successfully.",
      data: item,
    });

  } catch (err) {

    console.error(err);

    return res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};