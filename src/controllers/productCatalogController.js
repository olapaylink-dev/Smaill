import { db } from "../db/index.js";
import { productCatalog } from "../db/schema/product_catalog.ts";
import { and, eq } from "drizzle-orm";
import { generateEAN13 } from "../utils/barcode.js";
import { productCatalog } from "../db/schema/productCatalog.js";
import { organizations } from "../db/schema/organizations.js";

export const createProduct = async (req, res) => {
  try {

    const {
      organizationId,
      createdBy,
      name,
      description,
      brand,
      sku,
      category,
      imageUrl,
      unit,
      weight,
      // barcode,
      status,
    } = req.body;

    //----------------------------------------------------
    // Validation
    //----------------------------------------------------

    if (!organizationId) {
      return res.status(400).json({
        success: false,
        message: "Organization is required.",
      });
    }

    if (!name || name.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Product name is required.",
      });
    }

    //----------------------------------------------------
    // Check duplicate SKU within organization
    //----------------------------------------------------

    if (sku && sku.trim() !== "") {

      const existingProduct =
        await db.query.productCatalog.findFirst({

          where: and(
            eq(productCatalog.organizationId, organizationId),
            eq(productCatalog.sku, sku),
          ),
        });

      if (existingProduct) {

        return res.status(409).json({
          success: false,
          message:
            "A product with this SKU already exists.",
        });

      }
    }

    //----------------------------------------------------
    // Insert
    //----------------------------------------------------

    const barcode = generateEAN13();

    const [product] = await db
      .insert(productCatalog)
      .values({

        organizationId,

        createdBy,

        name: name.trim(),

        description: description || null,

        brand: brand || null,

        sku: sku || null,

        category: category || null,

        imageUrl: imageUrl || null,

        unit: unit || null,

        weight: weight || null,

        barcode: barcode || null,

        status: status || "ACTIVE",

      })
      .returning();

    //----------------------------------------------------
    // Success
    //----------------------------------------------------

    return res.status(200).json({

      success: true,

      message: "Product created successfully.",

      data: product,

    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({

      success: false,

      message: error.message,

    });

  }
};

export async function getMyProducts(req, res) {
  try {
    const ownerId = req.user.id;

    const products = await db
      .select({
        id: productCatalog.id,
        name: productCatalog.name,
        sku: productCatalog.sku,
        brand: productCatalog.brand,
        category: productCatalog.category,
        imageUrl: productCatalog.imageUrl,
        organizationId: productCatalog.organizationId,
        organizationName: organizations.name,
      })
      .from(productCatalog)
      .innerJoin(
        organizations,
        eq(
          productCatalog.organizationId,
          organizations.id,
        ),
      )
      .where(
        eq(organizations.ownerId, ownerId),
      );

    return res.status(200).json({
      success: true,
      data: products,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch products.",
    });
  }
}