/**
 * Salary Matching Algorithm - FR4: Link Expenses to Optimal Salary Dates
 *
 * This algorithm matches each expense to the best salary date, calculating:
 * - Optimal salary date (nearest prior salary)
 * - Idle days (days between salary and payment)
 * - Recommended payment date
 */

import type { Income } from "@/types/income";
import type { RecurringExpense, IrregularExpense } from "@/types/expense";
import { getExpenseAmount, getExpenseDueDate } from "@/types/expense";

/**
 * Salary match result for a single expense
 */
export interface SalaryMatch {
  expenseId: string;
  expenseLabel: string;
  expenseAmount: number;
  dueDate: Date;
  matchedSalaryDate: Date;
  matchedIncomeId: string;
  matchedIncomeSource: string;
  salaryAmount: number;
  idleDays: number;
  recommendedPaymentDate: Date;
  daysUntilDue: number;
  confidence: "high" | "medium" | "low";
}

/**
 * Find all salary dates within a date range from all income sources
 *
 * @param incomeSources - Array of income sources
 * @param startDate - Start of date range
 * @param endDate - End of date range
 * @returns Array of salary dates with metadata
 */
export function getAllSalaryDates(
  incomeSources: Income[],
  startDate: Date,
  endDate: Date
): Array<{ date: Date; incomeId: string; source: string; amount: number }> {
  const salaryDates: Array<{
    date: Date;
    incomeId: string;
    source: string;
    amount: number;
  }> = [];

  incomeSources
    .filter((income) => income.isActive)
    .forEach((income) => {
      income.salaryDates.forEach((date) => {
        if (date >= startDate && date <= endDate) {
          salaryDates.push({
            date: new Date(date),
            incomeId: income.id,
            source: income.source,
            amount: income.amount,
          });
        }
      });
    });

  // Sort by date ascending
  return salaryDates.sort((a, b) => a.date.getTime() - b.date.getTime());
}

/**
 * Find the optimal salary date for a given expense due date
 *
 * Strategy:
 * 1. Find the nearest salary date BEFORE the due date
 * 2. Minimize idle days while ensuring salary arrives before payment
 * 3. If no prior salary exists, use the nearest future salary (with warning)
 *
 * @param dueDate - Expense due date
 * @param salaryDates - Available salary dates with metadata
 * @param currentDate - Current date (for validation)
 * @returns Best matching salary date, or null if none available
 */
export function findOptimalSalaryDate(
  dueDate: Date,
  salaryDates: Array<{ date: Date; incomeId: string; source: string; amount: number }>
): {
  date: Date;
  incomeId: string;
  source: string;
  amount: number;
  idleDays: number;
  confidence: "high" | "medium" | "low";
} | null {
  if (salaryDates.length === 0) {
    return null;
  }

  const dueDateTimestamp = dueDate.getTime();

  // Find all salary dates before the due date
  const priorSalaries = salaryDates.filter((s) => s.date.getTime() < dueDateTimestamp);

  // Case 1: Found prior salary dates - use the nearest one
  if (priorSalaries.length > 0) {
    const nearest = priorSalaries[priorSalaries.length - 1]!;
    const idleDays = calculateDaysBetween(nearest.date, dueDate);

    // High confidence if idle days are reasonable (0-14 days)
    // Medium confidence if 15-30 days
    // Low confidence if >30 days
    let confidence: "high" | "medium" | "low" = "high";
    if (idleDays > 30) {
      confidence = "low";
    } else if (idleDays > 14) {
      confidence = "medium";
    }

    return {
      date: nearest.date,
      incomeId: nearest.incomeId,
      source: nearest.source,
      amount: nearest.amount,
      idleDays,
      confidence,
    };
  }

  // Case 2: No prior salary - use the next available salary (low confidence)
  const nextSalary = salaryDates[0]!;
  const idleDays = calculateDaysBetween(dueDate, nextSalary.date); // Negative days

  return {
    date: nextSalary.date,
    incomeId: nextSalary.incomeId,
    source: nextSalary.source,
    amount: nextSalary.amount,
    idleDays: -idleDays, // Negative to indicate salary comes AFTER due date
    confidence: "low",
  };
}

/**
 * Calculate days between two dates
 *
 * @param startDate - Start date
 * @param endDate - End date
 * @returns Number of days (integer)
 */
function calculateDaysBetween(startDate: Date, endDate: Date): number {
  const start = new Date(startDate);
  const end = new Date(endDate);

  // Reset time to midnight for accurate day calculation
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);

  const diffMs = end.getTime() - start.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Calculate recommended payment date based on salary date and idle time preferences
 *
 * Strategy:
 * - Pay 1-2 days before due date if salary arrived with enough buffer
 * - Pay same day as salary if it arrives very close to due date
 * - Pay immediately after salary if buffer is tight
 *
 * @param salaryDate - Date salary is received
 * @param dueDate - Expense due date
 * @param minIdleDays - Minimum idle days preference (from settings)
 * @returns Recommended payment date
 */
export function calculateRecommendedPaymentDate(
  salaryDate: Date,
  dueDate: Date,
  minIdleDays: number = 0
): Date {
  const idleDays = calculateDaysBetween(salaryDate, dueDate);

  // If salary arrives on or after due date, pay on salary date
  if (idleDays <= 0) {
    return new Date(salaryDate);
  }

  // If very close to due date (0-2 days), pay immediately after salary
  if (idleDays <= 2) {
    const paymentDate = new Date(salaryDate);
    paymentDate.setDate(paymentDate.getDate() + Math.max(minIdleDays, 0));
    return paymentDate;
  }

  // If moderate buffer (3-7 days), pay 1-2 days before due date
  if (idleDays <= 7) {
    const paymentDate = new Date(dueDate);
    paymentDate.setDate(paymentDate.getDate() - 1);
    return paymentDate;
  }

  // If large buffer (8+ days), pay 2-3 days before due date
  const paymentDate = new Date(dueDate);
  paymentDate.setDate(paymentDate.getDate() - 2);
  return paymentDate;
}

/**
 * Match a single expense to its optimal salary date
 *
 * @param expense - The expense to match
 * @param incomeSources - Available income sources
 * @param startDate - Start of projection period
 * @param endDate - End of projection period
 * @param currentDate - Current date
 * @param minIdleDays - Minimum idle days preference
 * @returns Salary match result, or null if no match possible
 */
export function matchExpenseToSalary(
  expense: RecurringExpense | IrregularExpense,
  incomeSources: Income[],
  startDate: Date,
  endDate: Date,
  currentDate: Date = new Date(),
  minIdleDays: number = 0
): SalaryMatch | null {
  const dueDate = getExpenseDueDate(expense);
  const amount = getExpenseAmount(expense);

  // Get all salary dates in the projection period
  const salaryDates = getAllSalaryDates(incomeSources, startDate, endDate);

  // Find optimal salary date
  const match = findOptimalSalaryDate(dueDate, salaryDates);

  if (!match) {
    return null;
  }

  // Calculate recommended payment date
  const recommendedPaymentDate = calculateRecommendedPaymentDate(
    match.date,
    dueDate,
    minIdleDays
  );

  // Calculate days until due from current date
  const daysUntilDue = calculateDaysBetween(currentDate, dueDate);

  return {
    expenseId: expense.id,
    expenseLabel: expense.label,
    expenseAmount: amount,
    dueDate,
    matchedSalaryDate: match.date,
    matchedIncomeId: match.incomeId,
    matchedIncomeSource: match.source,
    salaryAmount: match.amount,
    idleDays: match.idleDays,
    recommendedPaymentDate,
    daysUntilDue,
    confidence: match.confidence,
  };
}

/**
 * Match multiple expenses to salary dates
 *
 * @param expenses - Array of expenses
 * @param incomeSources - Available income sources
 * @param startDate - Start of projection period
 * @param endDate - End of projection period
 * @param currentDate - Current date
 * @param minIdleDays - Minimum idle days preference
 * @returns Array of salary matches
 */
export function matchExpensesToSalaries(
  expenses: Array<RecurringExpense | IrregularExpense>,
  incomeSources: Income[],
  startDate: Date,
  endDate: Date,
  currentDate: Date = new Date(),
  minIdleDays: number = 0
): SalaryMatch[] {
  const matches: SalaryMatch[] = [];

  expenses.forEach((expense) => {
    const match = matchExpenseToSalary(
      expense,
      incomeSources,
      startDate,
      endDate,
      currentDate,
      minIdleDays
    );

    if (match) {
      matches.push(match);
    }
  });

  // Sort by due date ascending
  return matches.sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
}

/**
 * Calculate total expenses allocated to a specific salary date
 *
 * Useful for determining if a single salary can cover all expenses allocated to it
 *
 * @param salaryDate - The salary date
 * @param matches - Array of salary matches
 * @returns Total amount allocated to this salary
 */
export function calculateSalaryAllocation(
  salaryDate: Date,
  matches: SalaryMatch[]
): { totalExpenses: number; expenseCount: number; expenses: SalaryMatch[] } {
  const salaryTimestamp = salaryDate.getTime();

  const allocatedExpenses = matches.filter(
    (match) => match.matchedSalaryDate.getTime() === salaryTimestamp
  );

  const totalExpenses = allocatedExpenses.reduce(
    (sum, match) => sum + match.expenseAmount,
    0
  );

  return {
    totalExpenses,
    expenseCount: allocatedExpenses.length,
    expenses: allocatedExpenses,
  };
}

/**
 * Detect potential issues with salary allocations
 *
 * Issues include:
 * - Salary amount insufficient to cover allocated expenses
 * - Too many expenses on a single salary date
 * - Negative idle days (salary after due date)
 *
 * @param matches - Array of salary matches
 * @param incomeSources - Income sources
 * @returns Array of warnings
 */
export function detectAllocationIssues(
  matches: SalaryMatch[]
): Array<{ type: "insufficient" | "overloaded" | "late"; message: string; severity: "high" | "medium" | "low" }> {
  const issues: Array<{
    type: "insufficient" | "overloaded" | "late";
    message: string;
    severity: "high" | "medium" | "low";
  }> = [];

  // Get unique salary dates
  const uniqueSalaryDates = Array.from(
    new Set(matches.map((m) => m.matchedSalaryDate.getTime()))
  ).map((timestamp) => new Date(timestamp));

  // Check each salary date
  uniqueSalaryDates.forEach((salaryDate) => {
    const allocation = calculateSalaryAllocation(salaryDate, matches);

    // Find the salary amount
    const salaryInfo = matches.find(
      (m) => m.matchedSalaryDate.getTime() === salaryDate.getTime()
    );

    if (salaryInfo) {
      // Check if expenses exceed salary
      if (allocation.totalExpenses > salaryInfo.salaryAmount) {
        issues.push({
          type: "insufficient",
          message: `Salary on ${salaryDate.toLocaleDateString()} ($${salaryInfo.salaryAmount.toFixed(2)}) insufficient to cover allocated expenses ($${allocation.totalExpenses.toFixed(2)})`,
          severity: "high",
        });
      }

      // Check if too many expenses (more than 10)
      if (allocation.expenseCount > 10) {
        issues.push({
          type: "overloaded",
          message: `${allocation.expenseCount} expenses allocated to salary on ${salaryDate.toLocaleDateString()}`,
          severity: "medium",
        });
      }
    }
  });

  // Check for negative idle days
  matches.forEach((match) => {
    if (match.idleDays < 0) {
      issues.push({
        type: "late",
        message: `"${match.expenseLabel}" due ${Math.abs(match.idleDays)} days before salary arrives`,
        severity: "high",
      });
    }
  });

  return issues;
}
