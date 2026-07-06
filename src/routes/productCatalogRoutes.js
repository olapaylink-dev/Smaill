import express from "express";

import {
  createProduct,
} from "../controllers/productCatalogController.js";

const router = express.Router();

router.post("/create-product", createProduct);

export default router;