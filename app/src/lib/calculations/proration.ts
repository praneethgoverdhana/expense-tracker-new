/**
 * Proration Calculator - FR3: Monthly Reserve Calculation
 *
 * Converts expenses of various frequencies into monthly reserve amounts.
 * This determines how much needs to be set aside each month for each expense.
 */

import type { ExpenseFrequency } from "@/types/common";
import type { RecurringExpense, IrregularExpense } from "@/types/expense";

/**
 * Frequency to months mapping
 */
const FREQUENCY_MONTHS: Record<ExpenseFrequency, number> = {
  monthly: 1,
  quarterly: 3,
  "semi-annual": 6,
  annual: 12,
  custom: 0, // Will use customFrequencyMonths
};

/**
 * Calculate monthly reserve amount for a recurring expense
 *
 * @param expense - The recurring expense
 * @returns Monthly reserve amount (prorated)
 *
 * @example
 * // Annual insurance of $1200
 * calculateMonthlyReserve({ amount: 1200, frequency: 'annual' })
 * // Returns: 100 (1200 / 12)
 */
export function calculateMonthlyReserve(expense: RecurringExpense): number {
  const { amount, frequency, customFrequencyMonths } = expense;

  // Handle custom frequency
  if (frequency === "custom") {
    if (!customFrequencyMonths || customFrequencyMonths <= 0) {
      throw new Error("Custom frequency requires valid customFrequencyMonths");
    }
    return amount / customFrequencyMonths;
  }

  // Handle standard frequencies
  const months = FREQUENCY_MONTHS[frequency];
  if (months <= 0) {
    throw new Error(`Invalid frequency: ${frequency}`);
  }

  return amount / months;
}

/**
 * Calculate monthly reserve for an irregular expense
 *
 * For irregular expenses, we use the estimated amount (or midpoint of range)
 * and prorate it based on the number of months until due date.
 *
 * @param expense - The irregular expense
 * @param currentDate - Current date for calculation (defaults to now)
 * @returns Monthly reserve amount
 */
export function calculateIrregularMonthlyReserve(
  expense: IrregularExpense,
  currentDate: Date = new Date()
): number {
  // Get the amount to use
  let amount: number;
  if (expense.amountType === "fixed") {
    amount = expense.amountFixed ?? 0;
  } else {
    // For range, use estimated or midpoint
    if (expense.amountEstimated) {
      amount = expense.amountEstimated;
    } else {
      const min = expense.amountMin ?? 0;
      const max = expense.amountMax ?? 0;
      amount = (min + max) / 2;
    }
  }

  // Calculate months until due
  const monthsUntilDue = calculateMonthsUntilDate(currentDate, expense.dueDate);

  // If due date is in the past or current month, full amount needed
  if (monthsUntilDue <= 0) {
    return amount;
  }

  // Prorate over remaining months
  return amount / monthsUntilDue;
}

/**
 * Calculate number of months between two dates
 *
 * @param startDate - Start date
 * @param endDate - End date
 * @returns Number of months (can be fractional)
 */
function calculateMonthsUntilDate(startDate: Date, endDate: Date): number {
  const start = new Date(startDate);
  const end = new Date(endDate);

  // Reset time to start of day for accurate comparison
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);

  // Calculate difference in months
  const yearsDiff = end.getFullYear() - start.getFullYear();
  const monthsDiff = end.getMonth() - start.getMonth();
  const daysDiff = end.getDate() - start.getDate();

  // Total months difference
  let totalMonths = yearsDiff * 12 + monthsDiff;

  // Add fractional month based on days
  if (daysDiff > 0) {
    const daysInStartMonth = new Date(
      start.getFullYear(),
      start.getMonth() + 1,
      0
    ).getDate();
    totalMonths += daysDiff / daysInStartMonth;
  }

  return Math.max(0, totalMonths);
}

/**
 * Calculate total monthly reserve required for all recurring expenses
 *
 * @param expenses - Array of recurring expenses
 * @returns Total monthly reserve amount
 */
export function calculateTotalMonthlyReserve(expenses: RecurringExpense[]): number {
  return expenses.reduce((total, expense) => {
    if (!expense.isActive) return total;
    return total + calculateMonthlyReserve(expense);
  }, 0);
}

/**
 * Calculate projected occurrences of an expense in a date range
 *
 * This determines how many times an expense will be due within a given period.
 *
 * @param expense - The recurring expense
 * @param startDate - Start of date range
 * @param endDate - End of date range
 * @returns Array of due dates within the range
 */
export function calculateExpenseOccurrences(
  expense: RecurringExpense,
  startDate: Date,
  endDate: Date
): Date[] {
  const occurrences: Date[] = [];
  let currentDueDate = new Date(expense.nextDueDate);

  // Determine the frequency in months
  let frequencyMonths: number;
  if (expense.frequency === "custom") {
    frequencyMonths = expense.customFrequencyMonths ?? 1;
  } else {
    frequencyMonths = FREQUENCY_MONTHS[expense.frequency];
  }

  // Find all occurrences within the date range
  while (currentDueDate <= endDate) {
    if (currentDueDate >= startDate) {
      occurrences.push(new Date(currentDueDate));
    }

    // Calculate next due date
    currentDueDate = new Date(
      currentDueDate.getFullYear(),
      currentDueDate.getMonth() + frequencyMonths,
      currentDueDate.getDate()
    );
  }

  return occurrences;
}

/**
 * Proration summary for reporting
 */
export interface ProrationSummary {
  expenseId: string;
  expenseLabel: string;
  fullAmount: number;
  frequency: ExpenseFrequency;
  monthlyReserve: number;
  prorationFactor: number;
}

/**
 * Generate proration summary for all recurring expenses
 *
 * @param expenses - Array of recurring expenses
 * @returns Array of proration summaries
 */
export function generateProrationSummary(
  expenses: RecurringExpense[]
): ProrationSummary[] {
  return expenses
    .filter((expense) => expense.isActive)
    .map((expense) => {
      const monthlyReserve = calculateMonthlyReserve(expense);
      const prorationFactor = expense.amount / monthlyReserve;

      return {
        expenseId: expense.id,
        expenseLabel: expense.label,
        fullAmount: expense.amount,
        frequency: expense.frequency,
        monthlyReserve,
        prorationFactor,
      };
    });
}

/**
 * Calculate how much has been "saved" toward an expense based on time elapsed
 *
 * Useful for showing progress toward upcoming expenses
 *
 * @param expense - The recurring expense
 * @param lastPaymentDate - Date of last payment (or start date)
 * @param currentDate - Current date
 * @returns Amount saved so far
 */
export function calculateAccumulatedReserve(
  expense: RecurringExpense,
  lastPaymentDate: Date,
  currentDate: Date = new Date()
): number {
  const monthlyReserve = calculateMonthlyReserve(expense);
  const monthsElapsed = calculateMonthsUntilDate(lastPaymentDate, currentDate);

  return monthlyReserve * monthsElapsed;
}

/**
 * Calculate proration with detailed explanation (for UI display)
 *
 * @param amount - The expense amount
 * @param frequency - The expense frequency
 * @param customFrequencyMonths - Custom frequency in months (if frequency is 'custom')
 * @returns MonthlyProration object with calculation details
 */
export function calculateProration(
  amount: number,
  frequency: ExpenseFrequency,
  customFrequencyMonths?: number
): {
  originalAmount: number;
  frequency: string;
  monthlyAmount: number;
  formula: string;
  explanation: string;
} {
  let months: number;
  let frequencyLabel: string;

  if (frequency === "custom") {
    if (!customFrequencyMonths || customFrequencyMonths <= 0) {
      throw new Error("Custom frequency requires valid customFrequencyMonths");
    }
    months = customFrequencyMonths;
    frequencyLabel = `every ${months} months`;
  } else {
    months = FREQUENCY_MONTHS[frequency];
    frequencyLabel = frequency;
  }

  const monthlyAmount = amount / months;
  const formula = `$${amount} ÷ ${months}`;
  const explanation = `${formula} = $${monthlyAmount.toFixed(2)}/month (${frequencyLabel})`;

  return {
    originalAmount: amount,
    frequency: frequencyLabel,
    monthlyAmount,
    formula,
    explanation,
  };
}
