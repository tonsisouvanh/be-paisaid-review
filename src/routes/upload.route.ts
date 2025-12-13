import express, { Request, Response, NextFunction } from "express";
import { upload, uploadMemory } from "../middleware/uploadMiddleware.js";
import { uploadToCloudinary } from "../services/cloud-upload.service.js";
import { MulterError } from "multer";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

// Wrapper to handle multer errors gracefully
const uploadMiddleware = (middleware: any) => {
  return (req: Request, res: Response, next: NextFunction) => {
    middleware(req, res, (err: any) => {
      if (err instanceof MulterError) {
        // Handle Multer-specific errors
        if (err.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({ message: "File is too large. limit is 5MB" });
        }
        return res.status(400).json({ message: err.message });
      } else if (err) {
        // Handle other errors (e.g., from fileFilter)
        return res.status(400).json({ message: err.message });
      }
      next();
    });
  };
};

// TODO: Add authentication middleware here if needed (e.g., verifyToken)

// Upload a single file
router.post("/", requireAuth, uploadMiddleware(upload.single("file")), (req: Request, res: Response) => {
  if (!req.file) {
    res.status(400).json({ message: "No file uploaded" });
    return;
  }

  // Normalize path for URL
  const pathUrl = req.file.path.replace(/\\/g, "/");
  // If pathUrl already starts with uploads/, we don't need to add it again if the static serve root is /uploads
  // Server.ts: app.use("/uploads", express.static(...))
  // Req.file.path is usually "uploads/..." (relative)
  // URL should be host + / + path
  const fileUrl = `${req.protocol}://${req.get("host")}/${pathUrl}`;

  res.status(200).json({
    message: "File uploaded successfully",
    data: {
      filename: req.file.filename,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      path: req.file.path,
      url: fileUrl,
    },
  });
});

// Upload a single file to Cloudinary
router.post("/cloud", requireAuth, uploadMiddleware(uploadMemory.single("file")), async (req: Request, res: Response) => {
  if (!req.file) {
    res.status(400).json({ message: "No file uploaded" });
    return;
  }

  try {
    const result = await uploadToCloudinary(req.file);
    res.status(200).json({
      message: "File uploaded to Cloudinary successfully",
      data: {
        filename: result.public_id,
        originalname: req.file.originalname,
        mimetype: result.format ? `${result.resource_type}/${result.format}` : req.file.mimetype,
        size: result.bytes,
        url: result.secure_url,
        provider: "cloudinary",
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: "Cloudinary upload failed", error: error.message });
  }
});

// Upload multiple files
router.post("/multiple", requireAuth, uploadMiddleware(upload.array("files", 10)), (req: Request, res: Response) => {
  if (!req.files || (req.files as Express.Multer.File[]).length === 0) {
    res.status(400).json({ message: "No files uploaded" });
    return;
  }

  const files = (req.files as Express.Multer.File[]).map((file) => {
    const pathUrl = file.path.replace(/\\/g, "/");
    return {
      filename: file.filename,
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      path: file.path,
      url: `${req.protocol}://${req.get("host")}/${pathUrl}`,
    };
  });

  res.status(200).json({
    message: "Files uploaded successfully",
    data: files,
  });
});

export default router;
