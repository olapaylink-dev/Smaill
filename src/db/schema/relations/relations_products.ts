import { relations } from "drizzle-orm";

import { users } from "../users.ts";
import { organizations } from "../organizations.ts";

import { productCatalog } from "../product_catalog.ts";
import { productItems } from "../product_items.ts";
import { productTransfers } from "../product_transfers.ts";
import { productScans } from "../product_scan_logs.ts";
import { ownershipTransfers } from "../ownership_transfers.ts";

////////////////////////////////////////////////////////////////
//
// PRODUCT CATALOG
//
////////////////////////////////////////////////////////////////

export const productCatalogRelations = relations(
    productCatalog,
    ({ one, many }) => ({

        //-----------------------------------------
        // Organization
        //-----------------------------------------

        organization: one(organizations, {
            fields: [productCatalog.organizationId],
            references: [organizations.id],
        }),

        //-----------------------------------------
        // User that created the catalog
        //-----------------------------------------

        createdByUser: one(users, {
            fields: [productCatalog.createdBy],
            references: [users.id],
            relationName: "productCreator",
        }),

        //-----------------------------------------
        // Product Items
        //-----------------------------------------

        items: many(productItems),

    }),
);

////////////////////////////////////////////////////////////////
//
// PRODUCT ITEMS
//
////////////////////////////////////////////////////////////////

export const productItemsRelations = relations(
    productItems,
    ({ one, many }) => ({

        //-----------------------------------------
        // Catalog
        //-----------------------------------------

        product: one(productCatalog, {
            fields: [productItems.productId],
            references: [productCatalog.id],
        }),

        //-----------------------------------------
        // Current Owner
        //-----------------------------------------

        currentOwner: one(users, {
            fields: [productItems.currentOwnerId],
            references: [users.id],
            relationName: "currentOwner",
        }),

        //-----------------------------------------
        // Transfers
        //-----------------------------------------

        transfers: many(productTransfers),

        //-----------------------------------------
        // Ownership History
        //-----------------------------------------

        ownershipTransfers: many(ownershipTransfers),

        //-----------------------------------------
        // Scans
        //-----------------------------------------

        scans: many(productScans),

    }),
);

////////////////////////////////////////////////////////////////
//
// PRODUCT TRANSFERS
//
////////////////////////////////////////////////////////////////

export const productTransfersRelations = relations(
    productTransfers,
    ({ one, many }) => ({

        //-----------------------------------------
        // Product Item
        //-----------------------------------------

        productItem: one(productItems, {
            fields: [productTransfers.productItemId],
            references: [productItems.id],
        }),

        //-----------------------------------------
        // Organization
        //-----------------------------------------

        organization: one(organizations, {
            fields: [productTransfers.organizationId],
            references: [organizations.id],
        }),

        //-----------------------------------------
        // Seller
        //-----------------------------------------

        fromOwner: one(users, {
            fields: [productTransfers.fromOwnerId],
            references: [users.id],
            relationName: "fromOwner",
        }),

        //-----------------------------------------
        // Buyer
        //-----------------------------------------

        toOwner: one(users, {
            fields: [productTransfers.toOwnerId],
            references: [users.id],
            relationName: "toOwner",
        }),

        //-----------------------------------------
        // User who initiated transfer
        //-----------------------------------------

        transferredByUser: one(users, {
            fields: [productTransfers.transferredBy],
            references: [users.id],
            relationName: "transferredBy",
        }),

        //-----------------------------------------
        // User who accepted transfer
        //-----------------------------------------

        acceptedByUser: one(users, {
            fields: [productTransfers.acceptedBy],
            references: [users.id],
            relationName: "acceptedBy",
        }),

        //-----------------------------------------
        // Verification scans
        //-----------------------------------------

        scans: many(productScans),

    }),
);

////////////////////////////////////////////////////////////////
//
// PRODUCT SCANS
//
////////////////////////////////////////////////////////////////

export const productScansRelations = relations(
    productScans,
    ({ one }) => ({

        //-----------------------------------------
        // Product Item
        //-----------------------------------------

        productItem: one(productItems, {
            fields: [productScans.productItemId],
            references: [productItems.id],
        }),

        //-----------------------------------------
        // User that scanned
        //-----------------------------------------

        user: one(users, {
            fields: [productScans.scannedBy],
            references: [users.id],
        }),

        //-----------------------------------------
        // Transfer
        //-----------------------------------------

        transfer: one(productTransfers, {
            fields: [productScans.transferId],
            references: [productTransfers.id],
        }),

    }),
);

////////////////////////////////////////////////////////////////
//
// OWNERSHIP TRANSFERS
//
////////////////////////////////////////////////////////////////

export const ownershipTransfersRelations = relations(
    ownershipTransfers,
    ({ one }) => ({

        //-----------------------------------------
        // Organization
        //-----------------------------------------

        organization: one(organizations, {
            fields: [ownershipTransfers.organizationId],
            references: [organizations.id],
        }),

        //-----------------------------------------
        // Product Item
        //-----------------------------------------

        productItem: one(productItems, {
            fields: [ownershipTransfers.productItemId],
            references: [productItems.id],
        }),

        //-----------------------------------------
        // Previous Owner
        //-----------------------------------------

        previousOwner: one(users, {
            fields: [ownershipTransfers.previousOwnerId],
            references: [users.id],
            relationName: "previousOwner",
        }),

        //-----------------------------------------
        // New Owner
        //-----------------------------------------

        newOwner: one(users, {
            fields: [ownershipTransfers.newOwnerId],
            references: [users.id],
            relationName: "newOwner",
        }),

        //-----------------------------------------
        // Initiated By
        //-----------------------------------------

        transferredByUser: one(users, {
            fields: [ownershipTransfers.transferredBy],
            references: [users.id],
            relationName: "ownershipTransferredBy",
        }),

    }),
);