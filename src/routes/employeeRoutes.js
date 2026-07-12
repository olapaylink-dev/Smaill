import express from "express";

import {
    inviteEmployee,
} from "../controllers/employeeController.js";

import { authenticate } from "../middleware/authenticate.js";

const router = express.Router();

router.post(
    "/invite",
    authenticate,
    inviteEmployee,
);

export default router;