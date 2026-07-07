import express from "express";
import { createOrganization } from "../controllers/organizationController.js";
import { authenticate } from "../middleware/authenticate.js";

const router = express.Router();

router.post(
  "/create",
  authenticate,
  createOrganization,
);

export default router;