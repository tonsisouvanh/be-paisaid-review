import express, { Request, Response } from "express";
import { upload } from "../middleware/uploadMiddleware";
import { responseFormatter } from "../lib/responseFormatter";

const router = express.Router();

// Upload a single file
router.post("/", upload.single("file"), (req: Request, res: Response) => {
  if (!req.file) {
    res.status(400).json({ success: false, message: "No file uploaded" });
    return;
  }

  const fileUrl = `${req.protocol}://${req.get("host")}/${req.file.path.replace(/\\/g, "/")}`;

  res.status(200).json({
    success: true,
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

// Upload multiple files
router.post("/multiple", upload.array("files", 10), (req: Request, res: Response) => {
  if (!req.files || (req.files as Express.Multer.File[]).length === 0) {
    res.status(400).json({ success: false, message: "No files uploaded" });
    return;
  }

  const files = (req.files as Express.Multer.File[]).map((file) => ({
    filename: file.filename,
    originalname: file.originalname,
    mimetype: file.mimetype,
    size: file.size,
    path: file.path,
    url: `${req.protocol}://${req.get("host")}/${file.path.replace(/\\/g, "/")}`,
  }));

  res.status(200).json({
    success: true,
    message: "Files uploaded successfully",
    data: files,
  });
});

export default router;
