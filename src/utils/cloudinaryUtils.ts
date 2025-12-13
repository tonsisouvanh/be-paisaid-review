/**
 * Extracts the public ID from a Cloudinary URL.
 * Example:
 * Input: "https://res.cloudinary.com/demo/image/upload/v1611306917/uploads/images/sample.jpg"
 * Output: "uploads/images/sample"
 */
export const extractPublicIdFromUrl = (url: string): string | null => {
  try {
    const regex = /\/upload\/(?:v\d+\/)?(.+)\.[a-zA-Z0-9]+$/;
    const match = url.match(regex);
    if (match && match[1]) {
      return match[1];
    }
    return null;
  } catch (error) {
    console.error("Error extracting public ID from URL:", url, error);
    return null;
  }
};
