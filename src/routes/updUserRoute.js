import express from 'express';

const router = express.Router();
import multer from "multer";
const upload = multer(); // simplest working version
import { saveHomeArea ,saveLightOn } from '../controllers/updUserController.js';

router.post(
  "/save-home-area",
  saveHomeArea
);
router.post(
  "/save-light-on",
  saveLightOn
);

export default router;