import express from 'express';

const router = express.Router();

import {
  signup,
  login,
  googleLogin,
  facebookLogin,
}  from '../controllers/authController.js';


// FULL ROUTES:
//
// POST /api/auth/signup
// POST /api/auth/login

router.post('/signup', signup);

router.post('/login', login);

router.post("/google", googleLogin);
router.post("/facebook", facebookLogin);

export default router;