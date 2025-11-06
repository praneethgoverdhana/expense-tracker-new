/**
 * Zod validation schemas for settings forms
 */

import { z } from "zod";

/**
 * General Settings Form Schema
 */
export const generalSettingsSchema = z.object({
  currency: z.enum(["USD", "EUR", "GBP", "CAD", "AUD"]),

  dateFormat: z.enum(["MM/DD/YYYY", "DD/MM/YYYY", "YYYY-MM-DD"]),

  weekStartDay: z.enum(["sunday", "monday", "saturday"]),

  theme: z.enum(["light", "dark", "system"]).default("system"),

  language: z.string().min(2).max(10).default("en"),
});

/**
 * Notification Settings Form Schema
 */
export const notificationSettingsSchema = z.object({
  emailReminders: z.boolean().default(false),

  browserNotifications: z.boolean().default(true),

  reminderDaysBefore: z
    .number()
    .int("Must be a whole number")
    .min(0, "Must be at least 0 days")
    .max(30, "Must be at most 30 days")
    .default(3),

  reminderThresholdAmount: z
    .number()
    .min(0, "Must be at least 0")
    .max(100000, "Must be at most 100,000")
    .default(100),

  emailAddress: z
    .string()
    .email("Invalid email address")
    .optional()
    .or(z.literal("")),
});

/**
 * Auto-Scheduling Settings Form Schema
 */
export const autoSchedulingSettingsSchema = z.object({
  enabled: z.boolean().default(true),

  riskTolerance: z.enum(["conservative", "moderate", "aggressive"]).default("moderate"),

  minIdleDays: z
    .number()
    .int("Must be a whole number")
    .min(0, "Must be at least 0 days")
    .max(30, "Must be at most 30 days")
    .default(0),

  maxIdleDays: z
    .number()
    .int("Must be a whole number")
    .min(0, "Must be at least 0 days")
    .max(90, "Must be at most 90 days")
    .default(14),

  preferredPaymentDay: z
    .number()
    .int("Must be a whole number")
    .min(1, "Must be between 1 and 31")
    .max(31, "Must be between 1 and 31")
    .optional(),
})
.refine(
  (data) => {
    // minIdleDays must be less than or equal to maxIdleDays
    return data.minIdleDays <= data.maxIdleDays;
  },
  {
    message: "Minimum idle days must be less than or equal to maximum idle days",
    path: ["maxIdleDays"],
  }
);

/**
 * Category Form Schema
 */
export const categorySchema = z.object({
  id: z.string().optional(), // Optional for new categories

  name: z
    .string()
    .min(1, "Category name is required")
    .max(50, "Category name must be less than 50 characters"),

  icon: z.string().max(10).optional(),

  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Color must be a valid hex code")
    .optional(),
});

/**
 * Tag Form Schema
 */
export const tagSchema = z.object({
  id: z.string().optional(), // Optional for new tags

  name: z
    .string()
    .min(1, "Tag name is required")
    .max(30, "Tag name must be less than 30 characters"),

  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Color must be a valid hex code")
    .optional(),
});

/**
 * Complete Settings Form Schema
 */
export const settingsSchema = z.object({
  general: generalSettingsSchema,
  notifications: notificationSettingsSchema,
  autoScheduling: autoSchedulingSettingsSchema,
});

/**
 * Type inference for general settings form
 */
export type GeneralSettingsFormData = z.infer<typeof generalSettingsSchema>;

/**
 * Type inference for notification settings form
 */
export type NotificationSettingsFormData = z.infer<typeof notificationSettingsSchema>;

/**
 * Type inference for auto-scheduling settings form
 */
export type AutoSchedulingSettingsFormData = z.infer<typeof autoSchedulingSettingsSchema>;

/**
 * Type inference for category form
 */
export type CategoryFormData = z.infer<typeof categorySchema>;

/**
 * Type inference for tag form
 */
export type TagFormData = z.infer<typeof tagSchema>;

/**
 * Type inference for complete settings form
 */
export type SettingsFormData = z.infer<typeof settingsSchema>;
