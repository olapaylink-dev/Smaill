import express from "express";

import {
    createTransfer,
    acceptTransfer,
    cancelTransfer,
    getTransferHistory,
    getTransferDetails,
    getTransfer,
    updateTransferDetails,
} from "../../src/controllers/productTransferController.js";
import { authenticate } from "../middleware/authenticate.js";
import { updateTransferProductItemStatus } from "../services/productTransferService.js";

const router = express.Router();

////////////////////////////////////////////////////////////
//
// Create Transfer
//
// Seller has already verified the product.
// Generates a temporary QR code.
//
////////////////////////////////////////////////////////////

router.post(
    "/create-transfer",
    authenticate,
    createTransfer,
);

////////////////////////////////////////////////////////////
//
// Accept Transfer
//
// Buyer scans seller's transfer QR.
//
////////////////////////////////////////////////////////////

router.post(
    "/accept-transfer",
    authenticate,
    acceptTransfer,
);

////////////////////////////////////////////////////////////
//
// Cancel Transfer
//
////////////////////////////////////////////////////////////

router.post(
    "/:transferId/cancel",
    authenticate,
    cancelTransfer,
);

////////////////////////////////////////////////////////////
//
// My Transfer History
//
////////////////////////////////////////////////////////////

router.get(
    "/history",
    authenticate,
    getTransferHistory,
);

////////////////////////////////////////////////////////////
//
// Transfer Details
//
////////////////////////////////////////////////////////////

router.get(
    "/:transferId",
    authenticate,
    getTransferDetails,
);

// router.post(
//     "/:transferId",
//     authenticate,
//     updateTransferDetails,
// );


router.get(
    "/:id",
    authenticate,
    getTransfer,
);


router.get(
    "/history",
    authenticate,
    getTransferHistory,
);

export default router;