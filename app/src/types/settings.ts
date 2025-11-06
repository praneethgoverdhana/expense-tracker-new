/**
 * Settings and preferences type definitions
 */

import type { Category, CurrencyCode, DateFormat, Tag, WeekStartDay } from "./common";

/**
 * User Settings - Application preferences and configuration
 */
export interface Settings {
  /** Unique key for settings (typically "user-settings") */
  key: string;

  /** General preferences */
  general: GeneralSettings;

  /** Category management */
  categories: Category[];

  /** Tag management */
  tags: Tag[];

  /** Notification preferences */
  notifications: NotificationSettings;

  /** Auto-scheduling preferences */
  autoScheduling: AutoSchedulingSettings;

  /** Last updated timestamp */
  updatedAt: Date;
}

/**
 * General application settings
 */
export interface GeneralSettings {
  /** Currency code */
  currency: CurrencyCode;

  /** Currency symbol */
  currencySymbol: string;

  /** Date format preference */
  dateFormat: DateFormat;

  /** Week start day */
  weekStartDay: WeekStartDay;

  /** Theme (light/dark/system) */
  theme: "light" | "dark" | "system";

  /** Language */
  language: string;
}

/**
 * Notification preferences
 */
export interface NotificationSettings {
  /** Enable email reminders */
  emailReminders: boolean;

  /** Enable browser notifications */
  browserNotifications: boolean;

  /** Days before due date to send reminder */
  reminderDaysBefore: number;

  /** Remind for expenses over this amount */
  reminderThresholdAmount: number;

  /** Email address for notifications */
  emailAddress?: string;
}

/**
 * Auto-scheduling preferences
 */
export interface AutoSchedulingSettings {
  /** Enable auto-scheduling */
  enabled: boolean;

  /** Risk tolerance (how early/late to schedule payments) */
  riskTolerance: "conservative" | "moderate" | "aggressive";

  /** Minimum idle days before using next salary */
  minIdleDays: number;

  /** Maximum idle days before considering payment late */
  maxIdleDays: number;

  /** Prefer paying bills on specific day of month */
  preferredPaymentDay?: number;
}

/**
 * Default categories for new installations
 */
export const DEFAULT_CATEGORIES: Category[] = [
  { id: "housing", name: "Housing", icon: "🏠", color: "#3b82f6" },
  { id: "utilities", name: "Utilities", icon: "⚡", color: "#10b981" },
  { id: "transportation", name: "Transportation", icon: "🚗", color: "#f59e0b" },
  { id: "food", name: "Food & Groceries", icon: "🍔", color: "#ef4444" },
  { id: "healthcare", name: "Healthcare", icon: "🏥", color: "#8b5cf6" },
  { id: "insurance", name: "Insurance", icon: "🛡️", color: "#06b6d4" },
  { id: "debt", name: "Debt Payments", icon: "💳", color: "#ec4899" },
  { id: "entertainment", name: "Entertainment", icon: "🎬", color: "#14b8a6" },
  { id: "shopping", name: "Shopping", icon: "🛍️", color: "#f97316" },
  { id: "other", name: "Other", icon: "📌", color: "#6b7280" },
];

/**
 * Default settings for new installations
 */
export const DEFAULT_SETTINGS: Settings = {
  key: "user-settings",
  general: {
    currency: "USD",
    currencySymbol: "$",
    dateFormat: "MM/DD/YYYY",
    weekStartDay: "sunday",
    theme: "system",
    language: "en",
  },
  categories: DEFAULT_CATEGORIES,
  tags: [],
  notifications: {
    emailReminders: false,
    browserNotifications: true,
    reminderDaysBefore: 3,
    reminderThresholdAmount: 100,
  },
  autoScheduling: {
    enabled: true,
    riskTolerance: "moderate",
    minIdleDays: 0,
    maxIdleDays: 14,
  },
  updatedAt: new Date(),
};
