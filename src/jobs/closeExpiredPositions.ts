import { prisma } from "../lib/prisma";

const exampleCronJob = async (): Promise<void> => {
  const today = new Date();

  try {
    // Your prisma qeury here

    console.log(`Example cron job executed at ${today}`);
  } catch (err) {
    console.error("Failed to update positions:", err);
  }
};

export default exampleCronJob;
