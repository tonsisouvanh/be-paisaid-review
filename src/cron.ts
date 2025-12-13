import cron from "node-cron";
import { config } from "./config/env.js";
import { cleanupOrphanedFiles } from "./jobs/cleanupOrphanedFiles.js";
import { cleanupCloudinary } from "./jobs/cleanupCloudinary.js";
import { logger } from "./lib/logger.js";

const isProdMode = config.nodeEnv === "production";
const schedule = isProdMode ? "0 0 * * *" : "* * * * *";

// Run orphaned file cleanup daily at 3:00 AM
cron.schedule("0 3 * * *", () => {
  cleanupOrphanedFiles();
});

// Daily at 4:00 AM - Cleanup Cloudinary Orphans
cron.schedule("0 4 * * *", () => {
  cleanupCloudinary();
});

/*
Cron time format:
┌───────────── minute (0 - 59)
│ ┌───────────── hour (0 - 23)
│ │ ┌───────────── day of month (1 - 31)
│ │ │ ┌───────────── month (1 - 12)
│ │ │ │ ┌───────────── day of week (0 - 7) (0 or 7 = Sunday)
│ │ │ │ │
* * * * *
| | | | |
| | | | └──── day of week
| | | └────── month
| | └──────── day of month
| └────────── hour
└──────────── minute

Examples:
* * * * *       → every minute
0 * * * *       → every hour (at minute 0)
0 0 * * *       → every day at midnight
0 9 * * 1-5     → every weekday at 9:00 AM
0 0 1 * *       → first day of the month at midnight
0 0 1 1 *       → every January 1st at midnight
*/
