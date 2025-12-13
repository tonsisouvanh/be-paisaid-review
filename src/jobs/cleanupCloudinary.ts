import { v2 as cloudinary } from "cloudinary";
import { prisma } from "../lib/prisma.js";
import { logger } from "../lib/logger.js";
import { extractPublicIdFromUrl } from "../utils/cloudinaryUtils.js";
import { deleteFromCloudinary } from "../services/cloud-upload.service.js";

/**
 * Cleanup orphaned files in Cloudinary.
 * This job:
 * 1. Fetches ALL valid file URLs from the DB.
 * 2. Fetches ALL resources from Cloudinary (prefix: 'uploads/').
 * 3. Deletes Cloudinary resources that are NOT in the DB and are older than 24 hours.
 */
export const cleanupCloudinary = async () => {
  logger.info("Starting Cloudinary cleanup job...");

  try {
    // 1. Collect all used Public IDs from Database
    const usedPublicIds = new Set<string>();

    const collectIds = (urls: (string | null)[]) => {
      urls.forEach((url) => {
        if (url && url.includes("cloudinary.com")) {
          const id = extractPublicIdFromUrl(url);
          if (id) usedPublicIds.add(id);
        }
      });
    };

    // -- Fetch DB Records --
    const users = await prisma.user.findMany({ select: { avatar: true } });
    collectIds(users.map((u) => u.avatar));

    const placeImages = await prisma.placeImage.findMany({ select: { url: true } });
    collectIds(placeImages.map((p) => p.url));

    const reviewImages = await prisma.reviewImage.findMany({ select: { url: true } });
    collectIds(reviewImages.map((r) => r.url));

    const categories = await prisma.category.findMany({ select: { icon: true } });
    collectIds(categories.map((c) => c.icon));

    const amenities = await prisma.amenity.findMany({ select: { icon: true } });
    collectIds(amenities.map((a) => a.icon));

    logger.info(`Found ${usedPublicIds.size} valid files in Database.`);

    // 2. Scan Cloudinary 'uploads/' folder
    let nextCursor = null;
    let deletedCount = 0;
    let processedCount = 0;

    do {
      // Fetch 500 resources at a time
      const result: any = await cloudinary.api.resources({
        type: "upload",
        prefix: "uploads/", // Only scan our folder
        max_results: 500,
        next_cursor: nextCursor,
      });

      const resources = result.resources;
      nextCursor = result.next_cursor;

      // 3. Compare and Delete
      for (const res of resources) {
        processedCount++;
        const publicId = res.public_id;
        const createdAt = new Date(res.created_at).getTime();
        const now = Date.now();
        const msg = `Checking ${publicId}...`;

        // If file is in DB, keep it
        if (usedPublicIds.has(publicId)) {
          continue;
        }

        // If file is older than 24 hours, delete it
        if (now - createdAt > 24 * 60 * 60 * 1000) {
          logger.info(`Deleting orphaned Cloudinary file: ${publicId}`);
          try {
            await deleteFromCloudinary(publicId, res.resource_type);
            deletedCount++;
          } catch (err) {
            logger.error(`Failed to delete ${publicId}:`, err);
          }
        }
      }
    } while (nextCursor);

    logger.info(`Cloudinary Cleanup Finished. Scanned: ${processedCount}, Deleted: ${deletedCount}`);
  } catch (error) {
    logger.error("Critical error in Cloudinary cleanup:", error);
  }
};
