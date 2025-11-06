/**
 * Zod validation schemas for income forms
 */

import { z } from "zod";

/**
 * Income Form Schema
 * Used for add/edit income source forms
 * Supports multiple salary dates per income source (FR2)
 */
export const incomeSchema = z.object({
  source: z
    .string()
    .min(1, "Income source name is required")
    .max(100, "Source name must be less than 100 characters"),

  amount: z
    .number({ message: "Amount must be a valid number" })
    .positive("Amount must be greater than 0")
    .max(10000000, "Amount must be less than 10,000,000"),

  frequency: z.enum(["weekly", "bi-weekly", "semi-monthly", "monthly", "quarterly", "variable"]),

  salaryDates: z
    .array(z.date({ message: "Salary date must be a valid date" }))
    .min(1, "At least one salary date is required")
    .max(31, "Maximum 31 salary dates allowed"),

  tags: z.array(z.string()).optional(),

  notes: z.string().max(500, "Notes must be less than 500 characters").optional(),

  isActive: z.boolean(),
})
.refine(
  (data) => {
    // Salary dates should be in chronological order
    if (data.salaryDates.length > 1) {
      for (let i = 1; i < data.salaryDates.length; i++) {
        if (data.salaryDates[i]! <= data.salaryDates[i - 1]!) {
          return false;
        }
      }
    }
    return true;
  },
  {
    message: "Salary dates must be in chronological order",
    path: ["salaryDates"],
  }
)
.refine(
  (data) => {
    // All salary dates should be unique
    const uniqueDates = new Set(
      data.salaryDates.map((date) => date.toISOString().split("T")[0])
    );
    return uniqueDates.size === data.salaryDates.length;
  },
  {
    message: "Salary dates must be unique (no duplicates)",
    path: ["salaryDates"],
  }
);

/**
 * Single salary date addition schema (for dynamic form)
 */
export const salaryDateSchema = z.object({
  date: z.date({ message: "Date must be a valid date" }),
});

/**
 * Type inference for income form
 */
export type IncomeFormData = z.infer<typeof incomeSchema>;

/**
 * Type inference for salary date
 */
export type SalaryDateFormData = z.infer<typeof salaryDateSchema>;
