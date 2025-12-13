import dayjs from "./dayjs-setup.js";

/**
 * Get the current time in local timezone as Day.js
 */
export function now() {
  return dayjs().tz();
}

/**
 * Get the current UTC time as JS Date
 */
export function nowUtc(): Date {
  return new Date();
}

/**
 * Get ISO string in local timezone (e.g. 2025-09-09T08:30:00+07:00)
 */
export function nowLocalISO(): string {
  return dayjs().tz().format("YYYY-MM-DDTHH:mm:ssZ");
}

/**
 * Get start and end of a given day in local timezone
 */
export function getDayRange(date: Date | string | number = new Date()) {
  const startOfDay = dayjs(date).tz().startOf("day").toDate();
  const endOfDay = dayjs(date).tz().endOf("day").toDate();
  return { startOfDay, endOfDay };
}

/**
 * Get start and end of the current week in local timezone
 */
export function getWeekRange(date: Date | string | number = new Date()) {
  const startOfWeek = dayjs(date).tz().startOf("week").toDate();
  const endOfWeek = dayjs(date).tz().endOf("week").toDate();
  return { startOfWeek, endOfWeek };
}

/**
 * Get start and end of the current month in local timezone
 */
export function getMonthRange(date: Date | string | number = new Date()) {
  const startOfMonth = dayjs(date).tz().startOf("month").toDate();
  const endOfMonth = dayjs(date).tz().endOf("month").toDate();
  return { startOfMonth, endOfMonth };
}

/**
 * Add or subtract days
 */
export function addDays(date: Date | string | number, days: number): Date {
  return dayjs(date).add(days, "day").toDate();
}

export function subtractDays(date: Date | string | number, days: number): Date {
  return dayjs(date).subtract(days, "day").toDate();
}

/**
 * Format a date in local timezone for API response
 */
export function formatISO(date: Date | string | number): string {
  return dayjs(date).tz().format("YYYY-MM-DDTHH:mm:ssZ");
}

/**
 * Format a date in human-readable form
 */
export function formatHuman(date: Date | string | number): string {
  return dayjs(date).tz().format("DD MMM YYYY, HH:mm");
}

/**
 * Convert JS Date to Day.js in local timezone
 */
export function toDayjs(date: Date) {
  return dayjs(date).tz();
}
