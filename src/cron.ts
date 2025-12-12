import cron from "node-cron";
import exampleCronJob from "./jobs/exampleCronJob";
import { cleanupOrphanedFiles } from "./jobs/cleanupOrphanedFiles";
import { config } from "./config/env";

const isProdMode = config.nodeEnv === "production";
const schedule = isProdMode ? "0 0 * * *" : "* * * * *";

cron.schedule(schedule, async () => {
  console.log("Running daily position close job...");
  await exampleCronJob();
});

// Run orphaned file cleanup daily at 3:00 AM
cron.schedule("0 3 * * *", async () => {
  await cleanupOrphanedFiles();
});

// Job 2: Send report every morning at 9 AM
// cron.schedule("0 9 * * *", async () => {
//   console.log("Sending daily report...");
//   await sendDailyReport();
// });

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
