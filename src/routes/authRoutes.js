import express from 'express';

const router = express.Router();

import {
  signup,
  login,
  googleLogin,
  facebookLogin,
  forgotPassword,
  resetPassword,
}  from '../controllers/authController.js';


// FULL ROUTES:
//
// POST /api/auth/signup
// POST /api/auth/login

router.post('/signup', signup);

router.post('/login', login);

router.post("/google", googleLogin);
router.post("/facebook", facebookLogin);

router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

export default router;