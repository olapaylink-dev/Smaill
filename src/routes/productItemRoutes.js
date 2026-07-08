import express from "express";
import { createProductItem,getProductItems} from "../controllers/productItemController.js";

const router = express.Router();

router.post("/add-product-item", createProductItem);
router.post("/", getProductItems);

export default router;