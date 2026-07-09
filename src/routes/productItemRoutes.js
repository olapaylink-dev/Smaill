import express from "express";
import { createProductItem,getProductItems} from "../controllers/productItemController.js";
import { authenticate } from "../middleware/authenticate.js";

const router = express.Router();

router.post("/add-product-item", createProductItem);

router.get(
  "/",
  authenticate,
  getProductItems,
);

export default router;