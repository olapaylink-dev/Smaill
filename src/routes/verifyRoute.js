import express from 'express';

const router = express.Router();

import {
  verify
}  from '../controllers/verifyController.js';

// POST /api/product/verify

router.post('/verify', verify);

export default router;