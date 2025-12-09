import prisma from "../lib/prisma";

const closeExpiredPositions = async (): Promise<void> => {
  const today = new Date();

  try {
    const result = await prisma.position.updateMany({
      where: {
        status: "published",
        closingDate: { lt: today },
      },
      data: {
        status: "closed",
      },
    });

    console.log(`${result.count} positions auto-closed.`);
  } catch (err) {
    console.error("Failed to update positions:", err);
  }
};

export default closeExpiredPositions;
