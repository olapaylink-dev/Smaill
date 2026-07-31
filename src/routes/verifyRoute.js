import express from 'express';

const router = express.Router();

import {
  verify,
  verifyProductItm
}  from '../controllers/verifyController.js';
import { authenticate } from '../middleware/authenticate.js';

// POST /api/product/verify

router.post(
  '/verify',
  authenticate,
   verify
  );

  router.post(
  '/verifyProductItm',
  authenticate,
   verifyProductItm
  );

export default router;