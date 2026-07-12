import express from "express";
import { createOrganization, getEmployees } from "../controllers/organizationController.js";
import { authenticate } from "../middleware/authenticate.js";
import { getMyOrganizations } from "../controllers/organizationController.js";
import { getOrganizationProducts } from "../controllers/productCatalogController.js";

const router = express.Router();

router.post(
  "/create",
  authenticate,
  createOrganization,
);

router.get(
  "/get-my-organizations",
  authenticate,
  getMyOrganizations
);

router.get(
  "/organizations/:organizationId/employees",
  authenticate,
  getEmployees,
);

export default router;