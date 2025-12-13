import fs from "fs/promises";
import path from "path";
import { prisma } from "../lib/prisma.js";
import { logger } from "../lib/logger.js";

const UPLOADS_DIR = path.join(process.cwd(), "uploads");

/**
 * Check if a file is referenced in the database.
 * We check all tables that might store file URLs.
 */
const isFileReferenced = async (filename: string): Promise<boolean> => {
  // Check User avatars
  const user = await prisma.user.findFirst({
    where: { avatar: { contains: filename } },
    select: { id: true },
  });
  if (user) return true;

  // Check Place images
  const placeImage = await prisma.placeImage.findFirst({
    where: { url: { contains: filename } },
    select: { id: true },
  });
  if (placeImage) return true;

  // Check Review images
  const reviewImage = await prisma.reviewImage.findFirst({
    where: { url: { contains: filename } },
    select: { id: true },
  });
  if (reviewImage) return true;

  // Check Categories (icons)
  const category = await prisma.category.findFirst({
    where: { icon: { contains: filename } },
    select: { id: true },
  });
  if (category) return true;

  // Check Amenities (icons)
  const amenity = await prisma.amenity.findFirst({
    where: { icon: { contains: filename } },
    select: { id: true },
  });
  if (amenity) return true;

  return false;
};

/**
 * Recursively get all files in a directory
 */
const getFilesRecursively = async (dir: string): Promise<string[]> => {
  let results: string[] = [];
  try {
    const list = await fs.readdir(dir);
    for (const file of list) {
      const filePath = path.join(dir, file);
      const stat = await fs.stat(filePath);
      if (stat && stat.isDirectory()) {
        results = results.concat(await getFilesRecursively(filePath));
      } else {
        results.push(filePath);
      }
    }
  } catch (err) {
    // Ignore errors for non-existent directories, etc.
  }
  return results;
};

export const cleanupOrphanedFiles = async () => {
  logger.info("Starting orphaned file cleanup...");

  try {
    const allFiles = await getFilesRecursively(UPLOADS_DIR);
    const now = Date.now();
    const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;

    let deletedCount = 0;
    let keepCount = 0;
    let errorCount = 0;

    for (const filePath of allFiles) {
      try {
        const stats = await fs.stat(filePath);
        const fileAge = now - stats.birthtimeMs; // Creation time

        // Only check files older than 24 hours
        if (fileAge > TWENTY_FOUR_HOURS) {
          const filename = path.basename(filePath);

          // Optimization: Skip system files or hidden files if any
          if (filename.startsWith(".")) continue;

          const isRef = await isFileReferenced(filename);

          if (!isRef) {
            await fs.unlink(filePath);
            logger.info(`Deleted orphaned file: ${filename}`);
            deletedCount++;
          } else {
            keepCount++;
          }
        } else {
          keepCount++;
        }
      } catch (err) {
        logger.error(`Error processing file ${filePath}:`, err);
        errorCount++;
      }
    }

    logger.info(`Cleanup finished. Deleted: ${deletedCount}, Kept: ${keepCount}, Errors: ${errorCount}`);
  } catch (error) {
    logger.error("Critical error during file cleanup:", error);
  }
};
