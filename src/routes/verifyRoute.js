import express from 'express';

const router = express.Router();

import {
  verify
}  from '../controllers/verifyController.js';
import { authenticate } from '../middleware/authenticate.js';

// POST /api/product/verify

router.post(
  '/verify',
  authenticate,
   verify
  );

export default router;