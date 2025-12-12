import fs from "fs/promises";
import path from "path";

// Implement file delete function
export const deleteFile = async (filePath: string): Promise<void> => {
  try {
    // Security: Prevent directory traversal
    const safePath = path.normalize(filePath).replace(/^(\.\.[\/\\])+/, "");

    // Ensure the path starts with 'uploads/' to restrict deletion to uploads directory
    if (!safePath.startsWith("uploads/") && !safePath.startsWith("uploads\\")) {
      throw new Error("Invalid file path: Must be within uploads directory");
    }

    const fullPath = path.join(process.cwd(), safePath);

    // Extra verify that fullPath is indeed under process.cwd()/uploads
    const uploadsDir = path.join(process.cwd(), "uploads");
    if (!fullPath.startsWith(uploadsDir)) {
      throw new Error("Invalid file path: Must be within uploads directory");
    }

    await fs.unlink(fullPath); // Delete the file
  } catch (error: any) {
    if (error.code === "ENOENT") {
      // File not found, log a warning but don't throw an error that stops the main process
      console.warn(`File not found, skipping deletion: ${filePath}`);
      // throw new Error("ENOENT"); // Optional: decide if you want to throw
    } else {
      console.error(`Error deleting file: ${filePath}`, error);
      throw new Error("File delete failed"); // Re-throw a generic error for other failures
    }
  }
};
