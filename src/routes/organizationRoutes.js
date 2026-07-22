import express from "express";
import { createOrganization, createRole, getEmployees, getOrganizationDashboard, getOrganizationRoles } from "../controllers/organizationController.js";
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
  "/:organizationId/employees",
  authenticate,
  getEmployees,
);

router.get(
    "/:organizationId/roles",
    authenticate,
    getOrganizationRoles,
);

router.post(
    "/roles",
    authenticate,
    createRole
);

router.get(
    "/:organizationId/products",
    authenticate,
    getOrganizationProducts,
);

router.get(
    "/:organizationId/dashboard",
    authenticate,
    getOrganizationDashboard,
);


export default router;