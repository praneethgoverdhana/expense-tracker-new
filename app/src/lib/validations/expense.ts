/**
 * Zod validation schemas for expense forms
 */

import { z } from "zod";

/**
 * Recurring Expense Form Schema
 * Used for add/edit recurring expense forms
 */
export const recurringExpenseSchema = z.object({
  label: z
    .string()
    .min(1, "Expense name is required")
    .max(100, "Expense name must be less than 100 characters"),

  amount: z
    .number({ message: "Amount must be a valid number" })
    .positive("Amount must be greater than 0")
    .max(1000000, "Amount must be less than 1,000,000"),

  frequency: z.enum(["monthly", "quarterly", "semi-annual", "annual", "custom"]),

  customFrequencyMonths: z
    .number()
    .int("Custom frequency must be a whole number")
    .positive("Custom frequency must be greater than 0")
    .max(120, "Custom frequency must be less than 120 months (10 years)")
    .optional(),

  nextDueDate: z.date({ message: "Next due date must be a valid date" }),

  category: z.string().optional(),

  tags: z.array(z.string()).optional(),

  notes: z.string().max(500, "Notes must be less than 500 characters").optional(),

  isActive: z.boolean(),
})
.refine(
  (data) => {
    // If frequency is "custom", customFrequencyMonths must be provided
    if (data.frequency === "custom") {
      return data.customFrequencyMonths !== undefined && data.customFrequencyMonths > 0;
    }
    return true;
  },
  {
    message: "Custom frequency in months is required when frequency is custom",
    path: ["customFrequencyMonths"],
  }
)
.refine(
  (data) => {
    // Next due date should be in the future or today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return data.nextDueDate >= today;
  },
  {
    message: "Next due date cannot be in the past",
    path: ["nextDueDate"],
  }
);

/**
 * Irregular Expense Form Schema
 * Used for add/edit irregular expense forms
 */
export const irregularExpenseSchema = z.object({
  label: z
    .string()
    .min(1, "Expense name is required")
    .max(100, "Expense name must be less than 100 characters"),

  amount: z
    .number()
    .positive("Amount must be greater than 0")
    .max(1000000, "Amount must be less than 1,000,000")
    .optional(),

  amountType: z.enum(["fixed", "range"]).optional(),

  amountFixed: z
    .number()
    .positive("Amount must be greater than 0")
    .max(1000000, "Amount must be less than 1,000,000")
    .optional(),

  amountMin: z
    .number()
    .positive("Minimum amount must be greater than 0")
    .max(1000000, "Amount must be less than 1,000,000")
    .optional(),

  amountMax: z
    .number()
    .positive("Maximum amount must be greater than 0")
    .max(1000000, "Amount must be less than 1,000,000")
    .optional(),

  amountEstimated: z
    .number()
    .positive("Estimated amount must be greater than 0")
    .max(1000000, "Amount must be less than 1,000,000")
    .optional(),

  dueDate: z.date({ message: "Due date must be a valid date" }),

  category: z.string().optional(),

  tags: z.array(z.string()).optional(),

  notes: z.string().max(500, "Notes must be less than 500 characters").optional(),

  isPaid: z.boolean(),
})
.refine(
  (data) => {
    // Must have either amount or (amountMin and amountMax)
    const hasFixedAmount = data.amount !== undefined && data.amount > 0;
    const hasRange = data.amountMin !== undefined && data.amountMin > 0 &&
                     data.amountMax !== undefined && data.amountMax > 0;
    return hasFixedAmount || hasRange;
  },
  {
    message: "Either a fixed amount or a min/max range is required",
    path: ["amount"],
  }
)
.refine(
  (data) => {
    // If both amountMin and amountMax exist, amountMin must be less than amountMax
    if (data.amountMin !== undefined && data.amountMax !== undefined) {
      return data.amountMin < data.amountMax;
    }
    return true;
  },
  {
    message: "Minimum amount must be less than maximum amount",
    path: ["amountMax"],
  }
);

/**
 * Type inference for recurring expense form
 */
export type RecurringExpenseFormData = z.infer<typeof recurringExpenseSchema>;

/**
 * Type inference for irregular expense form
 */
export type IrregularExpenseFormData = z.infer<typeof irregularExpenseSchema>;
