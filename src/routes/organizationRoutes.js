import express from "express";
import { createOrganization } from "../controllers/organizationController.js";
import { authenticate } from "../middleware/authenticate.js";
import { getMyOrganizations } from "../controllers/organizationController.js";

const router = express.Router();

router.post(
  "/create",
  authenticate,
  createOrganization,
);

router.post(
  "/get-my-organizations",
  authenticate,
  getMyOrganizations
);

export default router;