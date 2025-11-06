/**
 * Calculation Utilities
 *
 * Common helper functions for date calculations, formatting, etc.
 */

/**
 * Format currency amount
 *
 * @param amount - Amount to format
 * @param currency - Currency code (default USD)
 * @returns Formatted currency string
 */
export function formatCurrency(amount: number, currency: string = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Format percentage
 *
 * @param value - Value to format (0-100)
 * @param decimals - Number of decimal places (default 1)
 * @returns Formatted percentage string
 */
export function formatPercentage(value: number, decimals: number = 1): string {
  return `${value.toFixed(decimals)}%`;
}

/**
 * Calculate days between two dates
 *
 * @param startDate - Start date
 * @param endDate - End date
 * @returns Number of days (can be negative)
 */
export function daysBetween(startDate: Date, endDate: Date): number {
  const start = new Date(startDate);
  const end = new Date(endDate);

  // Reset time to midnight
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);

  const diffMs = end.getTime() - start.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Check if two dates are in the same month
 *
 * @param date1 - First date
 * @param date2 - Second date
 * @returns True if same month and year
 */
export function isSameMonth(date1: Date, date2: Date): boolean {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth()
  );
}

/**
 * Get the first day of a month
 *
 * @param date - Any date in the month
 * @returns First day of the month
 */
export function getMonthStart(date: Date): Date {
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  start.setHours(0, 0, 0, 0);
  return start;
}

/**
 * Get the last day of a month
 *
 * @param date - Any date in the month
 * @returns Last day of the month
 */
export function getMonthEnd(date: Date): Date {
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  end.setHours(23, 59, 59, 999);
  return end;
}

/**
 * Add months to a date
 *
 * @param date - Start date
 * @param months - Number of months to add (can be negative)
 * @returns New date
 */
export function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

/**
 * Add days to a date
 *
 * @param date - Start date
 * @param days - Number of days to add (can be negative)
 * @returns New date
 */
export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * Format date in a readable format
 *
 * @param date - Date to format
 * @param format - Format string (default "MMM DD, YYYY")
 * @returns Formatted date string
 */
export function formatDate(date: Date, format: string = "MMM DD, YYYY"): string {
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const monthsLong = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const day = date.getDate();
  const month = date.getMonth();
  const year = date.getFullYear();

  // Simple format replacement
  return format
    .replace("MMMM", monthsLong[month] ?? "")
    .replace("MMM", months[month] ?? "")
    .replace("MM", String(month + 1).padStart(2, "0"))
    .replace("DD", String(day).padStart(2, "0"))
    .replace("D", String(day))
    .replace("YYYY", String(year))
    .replace("YY", String(year).slice(2));
}

/**
 * Get relative time string (e.g., "in 3 days", "2 days ago")
 *
 * @param date - Date to compare
 * @param baseDate - Base date (default now)
 * @returns Relative time string
 */
export function getRelativeTime(date: Date, baseDate: Date = new Date()): string {
  const days = daysBetween(baseDate, date);

  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  if (days === -1) return "yesterday";

  if (days > 0) {
    if (days < 7) return `in ${days} days`;
    if (days < 30) return `in ${Math.floor(days / 7)} weeks`;
    if (days < 365) return `in ${Math.floor(days / 30)} months`;
    return `in ${Math.floor(days / 365)} years`;
  } else {
    const absDays = Math.abs(days);
    if (absDays < 7) return `${absDays} days ago`;
    if (absDays < 30) return `${Math.floor(absDays / 7)} weeks ago`;
    if (absDays < 365) return `${Math.floor(absDays / 30)} months ago`;
    return `${Math.floor(absDays / 365)} years ago`;
  }
}

/**
 * Round number to specified decimal places
 *
 * @param value - Value to round
 * @param decimals - Number of decimal places (default 2)
 * @returns Rounded value
 */
export function roundTo(value: number, decimals: number = 2): number {
  const multiplier = Math.pow(10, decimals);
  return Math.round(value * multiplier) / multiplier;
}

/**
 * Clamp a number between min and max
 *
 * @param value - Value to clamp
 * @param min - Minimum value
 * @param max - Maximum value
 * @returns Clamped value
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Calculate percentage of a value
 *
 * @param value - Value
 * @param total - Total
 * @returns Percentage (0-100)
 */
export function percentage(value: number, total: number): number {
  if (total === 0) return 0;
  return (value / total) * 100;
}

/**
 * Check if date is in the past
 *
 * @param date - Date to check
 * @param baseDate - Base date (default now)
 * @returns True if date is in the past
 */
export function isPast(date: Date, baseDate: Date = new Date()): boolean {
  return date < baseDate;
}

/**
 * Check if date is in the future
 *
 * @param date - Date to check
 * @param baseDate - Base date (default now)
 * @returns True if date is in the future
 */
export function isFuture(date: Date, baseDate: Date = new Date()): boolean {
  return date > baseDate;
}

/**
 * Check if date is today
 *
 * @param date - Date to check
 * @param baseDate - Base date (default now)
 * @returns True if date is today
 */
export function isToday(date: Date, baseDate: Date = new Date()): boolean {
  return daysBetween(baseDate, date) === 0;
}

/**
 * Get date range for current month
 *
 * @param date - Any date in the month (default now)
 * @returns Object with start and end dates
 */
export function getCurrentMonthRange(date: Date = new Date()): {
  start: Date;
  end: Date;
} {
  return {
    start: getMonthStart(date),
    end: getMonthEnd(date),
  };
}

/**
 * Get array of dates for each month in a range
 *
 * @param startDate - Start date
 * @param numberOfMonths - Number of months
 * @returns Array of month start dates
 */
export function getMonthRange(startDate: Date, numberOfMonths: number): Date[] {
  const months: Date[] = [];
  let currentMonth = getMonthStart(startDate);

  for (let i = 0; i < numberOfMonths; i++) {
    months.push(new Date(currentMonth));
    currentMonth = addMonths(currentMonth, 1);
  }

  return months;
}
