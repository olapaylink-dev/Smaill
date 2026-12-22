import { db } from "../db/index.js";
import { productCatalog } from "../db/schema/product_catalog.ts";
import { and, eq ,sql} from "drizzle-orm";
import { generateEAN13 } from "../utils/barcode.js";
import { organizations } from "../db/schema/organizations.ts";
import { productItems } from "../db/schema/product_items.ts";
import { fetchRecentScansHistory } from "../services/fetchRecentScansHistory.js";

import { organizationMembers } from "../db/schema/organization_members.ts";

async function canCreateProduct(userId, organizationId) {
  const organization = await db.query.organizations.findFirst({
    where: eq(organizations.id, organizationId),
  });

  if (!organization) {
    return { allowed: false, notFound: true };
  }

  // Organization owners can create products.
  if (organization.ownerId === userId) {
    return { allowed: true, notFound: false };
  }

  // Other users must be active members with products.create.
  const member = await db.query.organizationMembers.findFirst({
    where: and(
      eq(organizationMembers.organizationId, organizationId),
      eq(organizationMembers.userId, userId),
      eq(organizationMembers.status, "ACTIVE"),
    ),
    with: {
      role: true,
    },
  });

  const permissions = member?.role?.permissions ?? [];

  return {
    allowed: permissions.includes("products.create"),
    notFound: false,
  };
}

export const createProduct = async (req, res) => {
  try {

    const {
      organizationId,
      name,
      description,
      brand,
      sku,
      category,
      imageUrl,
      unit,
      weight,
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

    const authorization = await canCreateProduct(
      req.user.id,
      organizationId,
    );

    if (authorization.notFound) {
      return res.status(404).json({
        message: "Organization not found.",
      });
    }

    if (!authorization.allowed) {
      return res.status(403).json({
        message: "You do not have permission to create products in this organization.",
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

        createdBy: req.user.id,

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

   // console.error(error);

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
   // console.error(err);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch products.",
    });
  }
}


export const getOrganizationProducts = async (
  req,
  res,
) => {
  try {
    const { organizationId } = req.params;

    //-----------------------------------------
    // Validate
    //-----------------------------------------

    if (!organizationId) {
      return res.status(400).json({
        message: "Organization ID is required.",
      });
    }

    //-----------------------------------------
    // Check organization exists
    //-----------------------------------------

    const organization = await db.query.organizations.findFirst({
      where: eq(
        organizations.id,
        organizationId,
      ),
    });

    if (!organization) {
      return res.status(404).json({
        message: "Organization not found.",
      });
    }

    //-----------------------------------------
    // Load Products
    //-----------------------------------------

   // console.log("33333333333333333333333");
    const products = await db
      .select({
        id: productCatalog.id,

        organizationId:
            productCatalog.organizationId,

        createdBy:
            productCatalog.createdBy,

        name:
            productCatalog.name,

        description:
            productCatalog.description,

        brand:
            productCatalog.brand,

        sku:
            productCatalog.sku,

        category:
            productCatalog.category,

        imageUrl:
            productCatalog.imageUrl,

        unit:
            productCatalog.unit,

        weight:
            productCatalog.weight,

        barcode:
            productCatalog.barcode,

        status:
            productCatalog.status,

        createdAt:
            productCatalog.createdAt,

        updatedAt:
            productCatalog.updatedAt,

        //-------------------------------------
        // Number of generated items
        //-------------------------------------

        totalItems:
            sql`COUNT(${productItems.id})`,

        //-------------------------------------
        // Total scans
        //-------------------------------------

        totalScans:
            sql`COALESCE(SUM(${productItems.totalScans}),0)`,
      })
      .from(productCatalog)
      .leftJoin(
        productItems,
        eq(
          productCatalog.id,
          productItems.productId,
        ),
      )
      .where(
        eq(
          productCatalog.organizationId,
          organizationId,
        ),
      )
      .groupBy(productCatalog.id)
      .orderBy(productCatalog.createdAt);

    //console.log("44444444444444444444444");

    return res.status(200).json({
      message:
          "Products loaded successfully.",
      data: products,
    });
  } catch (error) {
   console.log(error);

    return res.status(500).json({
      message:
          "Unable to load products.",
    });
  }
};



export const getRecentScansHistory = async (req, res) => {
    try {

        const {
            page = 1,
            limit = 20,
            search = "",
        } = req.query;

        const scans = await fetchRecentScansHistory({

            userId: req.user.id,

            page: Number(page),

            limit: Number(limit),

            search,

        });

        return res.json({
            success: true,
            data: scans.data,
            pagination: scans.pagination,
        });

    } catch (err) {

        console.error(err);

        return res.status(500).json({

            success: false,

            message: "Unable to load scan history.",

        });

    }
};