/**
 * Common types and enums used throughout the application
 */

/**
 * Frequency options for recurring expenses
 */
export type ExpenseFrequency = "monthly" | "quarterly" | "semi-annual" | "annual" | "custom";

/**
 * Frequency options for income sources
 */
export type IncomeFrequency =
  | "weekly"
  | "bi-weekly"
  | "semi-monthly"
  | "monthly"
  | "quarterly"
  | "variable";

/**
 * Risk level for expenses based on available funds
 */
export type RiskLevel = "low" | "medium" | "high";

/**
 * Payment status for expenses
 */
export type PaymentStatus = "paid" | "pending" | "at-risk" | "scheduled";

/**
 * Amount type for irregular expenses
 */
export type AmountType = "fixed" | "range";

/**
 * Category for expenses
 */
export interface Category {
  id: string;
  name: string;
  icon?: string;
  color?: string;
}

/**
 * Tag for organizing expenses and income
 */
export interface Tag {
  id: string;
  name: string;
  color?: string;
}

/**
 * Base entity with common fields
 */
export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Date range for filtering and calculations
 */
export interface DateRange {
  start: Date;
  end: Date;
}

/**
 * Trend direction for financial metrics
 */
export type TrendDirection = "up" | "down" | "stable";

/**
 * Currency code (ISO 4217)
 */
export type CurrencyCode = "USD" | "EUR" | "GBP" | "CAD" | "AUD";

/**
 * Date format preference
 */
export type DateFormat = "MM/DD/YYYY" | "DD/MM/YYYY" | "YYYY-MM-DD";

/**
 * Week start day
 */
export type WeekStartDay = "sunday" | "monday" | "saturday";
