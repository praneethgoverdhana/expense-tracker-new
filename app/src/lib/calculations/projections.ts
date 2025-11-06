/**
 * Projection Calculator - FR6: 6-12 Month Cash Flow Projections
 *
 * Projects future cash flow by calculating:
 * - Expected income per month
 * - Expected expenses per month
 * - Running balance
 * - Surplus/deficit trends
 */

import type { Income } from "@/types/income";
import type { RecurringExpense, IrregularExpense } from "@/types/expense";
import type { UpcomingPayment } from "@/types/allocation";
import type { TrendDirection } from "@/types/common";
import { calculateExpenseOccurrences } from "./proration";
import { matchExpensesToSalaries } from "./salary-matching";
import { assessExpensesRisk } from "./risk-assessment";
import { getExpenseAmount } from "@/types/expense";

/**
 * Monthly projection data
 */
export interface MonthlyProjection {
  month: Date;
  monthLabel: string; // e.g., "Jan 2025"
  totalIncome: number;
  totalExpenses: number;
  netCashFlow: number;
  runningBalance: number;
  expenseCount: number;
  incomeCount: number;
  trend: TrendDirection;
}

/**
 * Complete projection result
 */
export interface ProjectionResult {
  startDate: Date;
  endDate: Date;
  monthlyProjections: MonthlyProjection[];
  totalIncome: number;
  totalExpenses: number;
  netCashFlow: number;
  averageMonthlyIncome: number;
  averageMonthlyExpenses: number;
  bestMonth: MonthlyProjection | null;
  worstMonth: MonthlyProjection | null;
  trend: TrendDirection;
}

/**
 * Get start and end of a month
 */
function getMonthBounds(date: Date): { start: Date; end: Date } {
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  start.setHours(0, 0, 0, 0);

  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  end.setHours(23, 59, 59, 999);

  return { start, end };
}

/**
 * Get month label (e.g., "Jan 2025")
 */
function getMonthLabel(date: Date): string {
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
  return `${months[date.getMonth()]} ${date.getFullYear()}`;
}

/**
 * Calculate total income for a specific month
 */
function calculateMonthIncome(
  incomeSources: Income[],
  month: Date
): { total: number; count: number } {
  const { start, end } = getMonthBounds(month);
  let total = 0;
  let count = 0;

  incomeSources
    .filter((income) => income.isActive)
    .forEach((income) => {
      income.salaryDates.forEach((date) => {
        if (date >= start && date <= end) {
          total += income.amount;
          count++;
        }
      });
    });

  return { total, count };
}

/**
 * Calculate total expenses for a specific month
 */
function calculateMonthExpenses(
  recurringExpenses: RecurringExpense[],
  irregularExpenses: IrregularExpense[],
  month: Date
): { total: number; count: number } {
  const { start, end } = getMonthBounds(month);
  let total = 0;
  let count = 0;

  // Recurring expenses - find occurrences in this month
  recurringExpenses
    .filter((expense) => expense.isActive)
    .forEach((expense) => {
      const occurrences = calculateExpenseOccurrences(expense, start, end);
      if (occurrences.length > 0) {
        total += expense.amount * occurrences.length;
        count += occurrences.length;
      }
    });

  // Irregular expenses - check if due in this month
  irregularExpenses
    .filter((expense) => !expense.isPaid)
    .forEach((expense) => {
      if (expense.dueDate >= start && expense.dueDate <= end) {
        total += getExpenseAmount(expense);
        count++;
      }
    });

  return { total, count };
}

/**
 * Determine trend direction based on values
 */
function determineTrend(current: number, previous: number): TrendDirection {
  if (current > previous * 1.05) return "up"; // More than 5% increase
  if (current < previous * 0.95) return "down"; // More than 5% decrease
  return "stable";
}

/**
 * Generate monthly projections for a date range
 *
 * @param incomeSources - Array of income sources
 * @param recurringExpenses - Array of recurring expenses
 * @param irregularExpenses - Array of irregular expenses
 * @param startMonth - Starting month for projections
 * @param numberOfMonths - Number of months to project (6-12)
 * @param startingBalance - Starting cash balance (default 0)
 * @returns Array of monthly projections
 */
export function generateMonthlyProjections(
  incomeSources: Income[],
  recurringExpenses: RecurringExpense[],
  irregularExpenses: IrregularExpense[],
  startMonth: Date = new Date(),
  numberOfMonths: number = 12,
  startingBalance: number = 0
): MonthlyProjection[] {
  const projections: MonthlyProjection[] = [];
  let runningBalance = startingBalance;
  let previousNetCashFlow = 0;

  // Normalize start month to beginning of month
  const currentMonth = new Date(startMonth.getFullYear(), startMonth.getMonth(), 1);

  for (let i = 0; i < numberOfMonths; i++) {
    const month = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + i, 1);

    // Calculate income and expenses for this month
    const income = calculateMonthIncome(incomeSources, month);
    const expenses = calculateMonthExpenses(
      recurringExpenses,
      irregularExpenses,
      month
    );

    // Calculate net cash flow
    const netCashFlow = income.total - expenses.total;

    // Update running balance
    runningBalance += netCashFlow;

    // Determine trend
    const trend = i === 0 ? "stable" : determineTrend(netCashFlow, previousNetCashFlow);

    projections.push({
      month,
      monthLabel: getMonthLabel(month),
      totalIncome: income.total,
      totalExpenses: expenses.total,
      netCashFlow,
      runningBalance,
      expenseCount: expenses.count,
      incomeCount: income.count,
      trend,
    });

    previousNetCashFlow = netCashFlow;
  }

  return projections;
}

/**
 * Generate complete projection analysis
 *
 * @param incomeSources - Array of income sources
 * @param recurringExpenses - Array of recurring expenses
 * @param irregularExpenses - Array of irregular expenses
 * @param startMonth - Starting month for projections
 * @param numberOfMonths - Number of months to project (6-12)
 * @param startingBalance - Starting cash balance
 * @returns Complete projection result
 */
export function generateProjectionAnalysis(
  incomeSources: Income[],
  recurringExpenses: RecurringExpense[],
  irregularExpenses: IrregularExpense[],
  startMonth: Date = new Date(),
  numberOfMonths: number = 12,
  startingBalance: number = 0
): ProjectionResult {
  const monthlyProjections = generateMonthlyProjections(
    incomeSources,
    recurringExpenses,
    irregularExpenses,
    startMonth,
    numberOfMonths,
    startingBalance
  );

  // Calculate totals
  const totalIncome = monthlyProjections.reduce((sum, p) => sum + p.totalIncome, 0);
  const totalExpenses = monthlyProjections.reduce((sum, p) => sum + p.totalExpenses, 0);
  const netCashFlow = totalIncome - totalExpenses;

  // Calculate averages
  const averageMonthlyIncome = totalIncome / numberOfMonths;
  const averageMonthlyExpenses = totalExpenses / numberOfMonths;

  // Find best and worst months
  const sortedByNetCashFlow = [...monthlyProjections].sort(
    (a, b) => b.netCashFlow - a.netCashFlow
  );
  const bestMonth = sortedByNetCashFlow[0] ?? null;
  const worstMonth = sortedByNetCashFlow[sortedByNetCashFlow.length - 1] ?? null;

  // Determine overall trend
  const firstThreeAvg =
    monthlyProjections.slice(0, 3).reduce((sum, p) => sum + p.netCashFlow, 0) / 3;
  const lastThreeAvg =
    monthlyProjections
      .slice(numberOfMonths - 3)
      .reduce((sum, p) => sum + p.netCashFlow, 0) / 3;
  const trend = determineTrend(lastThreeAvg, firstThreeAvg);

  // Date range
  const startDate = monthlyProjections[0]?.month ?? startMonth;
  const endDate =
    monthlyProjections[monthlyProjections.length - 1]?.month ??
    new Date(startMonth.getFullYear(), startMonth.getMonth() + numberOfMonths, 0);

  return {
    startDate,
    endDate,
    monthlyProjections,
    totalIncome,
    totalExpenses,
    netCashFlow,
    averageMonthlyIncome,
    averageMonthlyExpenses,
    bestMonth,
    worstMonth,
    trend,
  };
}

/**
 * Calculate upcoming payments (next 30 days)
 *
 * @param recurringExpenses - Array of recurring expenses
 * @param irregularExpenses - Array of irregular expenses
 * @param incomeSources - Array of income sources
 * @param currentDate - Current date
 * @param daysAhead - Number of days to look ahead (default 30)
 * @returns Array of upcoming payments
 */
export function calculateUpcomingPayments(
  recurringExpenses: RecurringExpense[],
  irregularExpenses: IrregularExpense[],
  incomeSources: Income[],
  currentDate: Date = new Date(),
  daysAhead: number = 30
): UpcomingPayment[] {
  const startDate = new Date(currentDate);
  const endDate = new Date(currentDate);
  endDate.setDate(endDate.getDate() + daysAhead);

  const upcomingPayments: UpcomingPayment[] = [];

  // Process recurring expenses
  recurringExpenses
    .filter((expense) => expense.isActive)
    .forEach((expense) => {
      const occurrences = calculateExpenseOccurrences(expense, startDate, endDate);
      occurrences.forEach((dueDate) => {
        // Match to salary
        const matches = matchExpensesToSalaries(
          [expense],
          incomeSources,
          startDate,
          endDate,
          currentDate
        );
        const match = matches[0];

        if (match) {
          const riskAssessment = assessExpensesRisk([match])[0];

          upcomingPayments.push({
            expenseId: expense.id,
            label: expense.label,
            amount: expense.amount,
            dueDate,
            category: expense.category,
            recommendedPaymentDate: match.recommendedPaymentDate,
            linkedSalaryDate: match.matchedSalaryDate,
            status: riskAssessment?.status ?? "optimal",
            daysUntilDue: match.daysUntilDue,
          });
        }
      });
    });

  // Process irregular expenses
  irregularExpenses
    .filter((expense) => !expense.isPaid)
    .forEach((expense) => {
      if (expense.dueDate >= startDate && expense.dueDate <= endDate) {
        // Match to salary
        const matches = matchExpensesToSalaries(
          [expense],
          incomeSources,
          startDate,
          endDate,
          currentDate
        );
        const match = matches[0];

        if (match) {
          const riskAssessment = assessExpensesRisk([match])[0];

          upcomingPayments.push({
            expenseId: expense.id,
            label: expense.label,
            amount: getExpenseAmount(expense),
            dueDate: expense.dueDate,
            category: expense.category,
            recommendedPaymentDate: match.recommendedPaymentDate,
            linkedSalaryDate: match.matchedSalaryDate,
            status: riskAssessment?.status ?? "optimal",
            daysUntilDue: match.daysUntilDue,
          });
        }
      }
    });

  // Sort by due date
  return upcomingPayments.sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
}

/**
 * Calculate savings capacity (FR5) - how much is left after all expenses
 *
 * @param monthlyProjection - Projection for a specific month
 * @returns Savings capacity
 */
export function calculateSavingsCapacity(
  monthlyProjection: MonthlyProjection
): {
  netAvailable: number;
  savingsPercentage: number;
  canSave: boolean;
} {
  const netAvailable = monthlyProjection.netCashFlow;
  const savingsPercentage =
    monthlyProjection.totalIncome > 0
      ? (netAvailable / monthlyProjection.totalIncome) * 100
      : 0;
  const canSave = netAvailable > 0;

  return {
    netAvailable,
    savingsPercentage: Math.round(savingsPercentage * 10) / 10, // Round to 1 decimal
    canSave,
  };
}

/**
 * Identify months with potential cash flow issues
 *
 * @param projections - Array of monthly projections
 * @param threshold - Minimum acceptable balance (default 0)
 * @returns Array of months with issues
 */
export function identifyCashFlowIssues(
  projections: MonthlyProjection[],
  threshold: number = 0
): Array<{
  month: Date;
  monthLabel: string;
  issue: string;
  severity: "high" | "medium" | "low";
  runningBalance: number;
}> {
  const issues: Array<{
    month: Date;
    monthLabel: string;
    issue: string;
    severity: "high" | "medium" | "low";
    runningBalance: number;
  }> = [];

  projections.forEach((projection) => {
    // Negative balance
    if (projection.runningBalance < threshold) {
      const deficit = threshold - projection.runningBalance;
      issues.push({
        month: projection.month,
        monthLabel: projection.monthLabel,
        issue: `Running balance below threshold by $${deficit.toFixed(2)}`,
        severity: projection.runningBalance < -100 ? "high" : "medium",
        runningBalance: projection.runningBalance,
      });
    }

    // Negative cash flow
    if (projection.netCashFlow < 0) {
      issues.push({
        month: projection.month,
        monthLabel: projection.monthLabel,
        issue: `Expenses exceed income by $${Math.abs(projection.netCashFlow).toFixed(2)}`,
        severity: Math.abs(projection.netCashFlow) > 500 ? "high" : "medium",
        runningBalance: projection.runningBalance,
      });
    }

    // Low income
    if (projection.incomeCount === 0) {
      issues.push({
        month: projection.month,
        monthLabel: projection.monthLabel,
        issue: "No income scheduled for this month",
        severity: "high",
        runningBalance: projection.runningBalance,
      });
    }
  });

  return issues;
}
