
import express from "express";

import {
    inviteEmployee,
} from "../controllers/employeeController.js";

import { authenticate } from "../middleware/authenticate.js";
import { acceptInvitation, getInvitation } from "../controllers/invitationController.js";

const router = express.Router();

// router.post(
//     "/invite",
//     authenticate,
//     inviteEmployee,
// );

router.get(
    "/:token",
    getInvitation,
);

router.post(
    "/accept",
    authenticate,
    acceptInvitation,
);

export default router;








