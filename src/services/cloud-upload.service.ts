import { v2 as cloudinary } from "cloudinary";
import stream from "stream";
import { v4 as uuidv4 } from "uuid";
import path from "path";
import { sanitizeFileName } from "../lib/utils.js";
import { config } from "../config/env.js";

/**
 * Uploads a buffer to Cloudinary using upload_stream.
 * Automatically determines folder based on mimetype.
 */
export const uploadToCloudinary = (file: Express.Multer.File): Promise<any> => {
  return new Promise((resolve, reject) => {
    // Determine folder same as local strategy
    let folder = `${config.cloudinaryUploadFolder}/`;
    if (file.mimetype.startsWith("image/")) {
      folder += "images";
    } else if (file.mimetype.startsWith("application/pdf")) {
      folder += "documents";
    } else {
      folder += "others";
    }

    // Sanitize filename
    const uniqueSuffix = uuidv4();
    const cleanName = sanitizeFileName(path.parse(file.originalname).name);
    // Cloudinary public_id typically does not include extension if format is auto-detected,
    // but having unique ID is good.
    const publicId = `${cleanName}-${uniqueSuffix}`;

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: folder,
        public_id: publicId,
        resource_type: "auto", // auto-detect image/video/raw
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    const bufferStream = new stream.PassThrough();
    bufferStream.end(file.buffer);
    bufferStream.pipe(uploadStream);
  });
};

/**
 * Deletes a file from Cloudinary.
 * @param publicId The public ID of the file (e.g., "uploads/images/filename")
 * @param resourceType The type of resource ("image", "video", or "raw"). Defaults to "image".
 */
export const deleteFromCloudinary = async (publicId: string, resourceType: "image" | "video" | "raw" = "image") => {
  try {
    // cloudinary.uploader.destroy returns a Promise if no callback is provided
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
      invalidate: true, // Purge the CDN cache
    });
    return result;
  } catch (error) {
    console.error("Error deleting from Cloudinary:", error);
    throw error;
  }
};
