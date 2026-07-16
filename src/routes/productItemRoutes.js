import express from "express";
import { createProductItem,getProductItems, getRecentScans} from "../controllers/productItemController.js";

import { Router } from "express";
import { getMyProducts } from "../controllers/myProductController.js";
import { authenticate } from "../middleware/authenticate.js";
import { getOwnershipHistory } from "../controllers/productHistoryController.js";
const router = express.Router();

router.post("/add-product-item", createProductItem);

router.get(
  "/",
  authenticate,
  getProductItems,
);

router.get(
    "/recent-scans",
    authenticate,
    getRecentScans,
);

router.get(
    "/:productItemId/ownership-history",
    authenticate,
    getOwnershipHistory,
);

router.get(
    "/my-products",
    authenticate,
    getMyProducts,
);




export default router;