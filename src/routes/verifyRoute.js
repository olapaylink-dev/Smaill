import express from 'express';

const router = express.Router();

import {
  verify
}  from '../controllers/verifyController.js';

router.post('/verify', verify);

export default router;