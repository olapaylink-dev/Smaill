import express from "express";

import {
  createProduct,
  getMyProducts,
} from "../controllers/productCatalogController.js";
import { authenticate } from "../middleware/authenticate.js";

const router = express.Router();

router.post("/create-product", createProduct);

router.get(
  "/get-my-products",
  authenticate,
  getMyProducts,
);





export default router;