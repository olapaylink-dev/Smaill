import express from 'express';

const router = express.Router();

import {
  signup,
  login,
  googleLogin,
  facebookLogin,
  forgotPassword,
  resetPassword,
  getMe,
  piLogin,
} from '../controllers/authController.js';

import { authenticate } from '../middleware/authenticate.js';

// FULL ROUTES:
//
// POST /api/auth/signup
// POST /api/auth/login

router.post("/pi", piLogin);

router.post('/signup', signup);

router.post('/login', login);
router.get('/me', authenticate, getMe);

router.post("/google", googleLogin);
router.post("/facebook", facebookLogin);

router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

export default router;