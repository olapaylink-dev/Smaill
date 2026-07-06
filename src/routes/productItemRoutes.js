import express from "express";
import { createProductItem } from "../controllers/productItemController.js";

const router = express.Router();

router.post("/add-product-item", createProductItem);

export default router;