/**
 * Expense type definitions
 */

import type { AmountType, BaseEntity, Category, ExpenseFrequency, Tag } from "./common";

/**
 * Recurring Expense - Expenses that occur on a regular schedule
 * Examples: Rent (monthly), Car Insurance (annual), Water Bill (quarterly)
 */
export interface RecurringExpense extends BaseEntity {
  /** Display name for the expense */
  label: string;

  /** Fixed amount for this expense */
  amount: number;

  /** How often this expense occurs */
  frequency: ExpenseFrequency;

  /**
   * Custom frequency in months (only used when frequency is "custom")
   * Example: 18 for every 18 months
   */
  customFrequencyMonths?: number;

  /** Next date this expense is due */
  nextDueDate: Date;

  /** Category this expense belongs to */
  category?: Category;

  /** Tags for organization */
  tags?: Tag[];

  /** Optional notes or description */
  notes?: string;

  /** Whether this expense is active */
  isActive: boolean;
}

/**
 * Irregular Expense - One-time or unpredictable expenses
 * Examples: Car Repair, Medical Bills, Holiday Shopping
 */
export interface IrregularExpense extends BaseEntity {
  /** Display name for the expense */
  label: string;

  /** Type of amount (fixed or range) */
  amountType: AmountType;

  /** Fixed amount (used when amountType is "fixed") */
  amountFixed?: number;

  /** Minimum amount (used when amountType is "range") */
  amountMin?: number;

  /** Maximum amount (used when amountType is "range") */
  amountMax?: number;

  /** Expected or estimated amount (for calculations) */
  amountEstimated?: number;

  /** Due date for this expense */
  dueDate: Date;

  /** Category this expense belongs to */
  category?: Category;

  /** Tags for organization */
  tags?: Tag[];

  /** Optional notes or description */
  notes?: string;

  /** Whether this expense has been paid */
  isPaid: boolean;
}

/**
 * Combined expense type for generic operations
 */
export type Expense = RecurringExpense | IrregularExpense;

/**
 * Type guard to check if expense is recurring
 */
export function isRecurringExpense(expense: Expense): expense is RecurringExpense {
  return "frequency" in expense && "nextDueDate" in expense;
}

/**
 * Type guard to check if expense is irregular
 */
export function isIrregularExpense(expense: Expense): expense is IrregularExpense {
  return "amountType" in expense && "dueDate" in expense;
}

/**
 * Helper to get the amount from any expense type
 */
export function getExpenseAmount(expense: Expense): number {
  if (isRecurringExpense(expense)) {
    return expense.amount;
  } else {
    // For irregular expenses, return fixed or estimated or average of range
    if (expense.amountType === "fixed" && expense.amountFixed !== undefined) {
      return expense.amountFixed;
    }
    if (expense.amountEstimated !== undefined) {
      return expense.amountEstimated;
    }
    if (expense.amountMin !== undefined && expense.amountMax !== undefined) {
      return (expense.amountMin + expense.amountMax) / 2;
    }
    return 0;
  }
}

/**
 * Helper to get the due date from any expense type
 */
export function getExpenseDueDate(expense: Expense): Date {
  if (isRecurringExpense(expense)) {
    return expense.nextDueDate;
  } else {
    return expense.dueDate;
  }
}
