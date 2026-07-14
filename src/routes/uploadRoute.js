import express from "express";
import cloudinary from "./cloudinary.js";
import upload from "./multer.js";

const router = express.Router();

router.post("/upload", upload.single("image"), async (req, res) => {
    //console.log("Calling")
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No image uploaded",
      });
    }

    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder: "smaill/products",
          },
          (error, result) => {
            if (error) {
              reject(error);
            } else {
              resolve(result);
            }
          }
        )
        .end(req.file.buffer);
    });

    res.status(200).json({
      success: true,
      imageUrl: result.secure_url,
      publicId: result.public_id,
    });
  } catch (err) {
   // console.error(err);

    res.status(500).json({
      success: false,
      message: "Upload failed",
      error: err.message,
    });
  }
});

export default router;