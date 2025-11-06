/**
 * Calculation Orchestrator
 *
 * Coordinates all calculation modules to produce comprehensive results.
 * This is the main entry point for all business logic calculations.
 */

import type { Income } from "@/types/income";
import type { RecurringExpense, IrregularExpense } from "@/types/expense";
import type { MonthlyAllocation, DashboardSummary, ExpenseAllocation } from "@/types/allocation";
import type { AutoSchedulingSettings } from "@/types/settings";

import { calculateTotalMonthlyReserve, calculateMonthlyReserve } from "./proration";
import {
  matchExpensesToSalaries,
  getAllSalaryDates,
  detectAllocationIssues,
} from "./salary-matching";
import { assessExpensesRisk, getRiskSummary } from "./risk-assessment";
import {
  generateProjectionAnalysis,
  calculateUpcomingPayments,
  identifyCashFlowIssues,
} from "./projections";

/**
 * Complete calculation result
 */
export interface CalculationResult {
  // Current month allocation
  currentMonth: MonthlyAllocation;

  // Dashboard summary
  dashboard: DashboardSummary;

  // 12-month projections
  projections: ReturnType<typeof generateProjectionAnalysis>;

  // Cash flow issues
  issues: ReturnType<typeof identifyCashFlowIssues>;

  // Allocation warnings
  warnings: ReturnType<typeof detectAllocationIssues>;
}

/**
 * Main orchestrator - calculates everything needed for the application
 *
 * @param recurringExpenses - Array of recurring expenses
 * @param irregularExpenses - Array of irregular expenses
 * @param incomeSources - Array of income sources
 * @param settings - Auto-scheduling settings (optional)
 * @param currentDate - Current date (defaults to now)
 * @returns Complete calculation result
 */
export async function calculateAll(
  recurringExpenses: RecurringExpense[],
  irregularExpenses: IrregularExpense[],
  incomeSources: Income[],
  settings?: AutoSchedulingSettings,
  currentDate: Date = new Date()
): Promise<CalculationResult> {
  // Get active expenses
  const activeRecurring = recurringExpenses.filter((e) => e.isActive);
  const unpaidIrregular = irregularExpenses.filter((e) => !e.isPaid);
  const allExpenses = [...activeRecurring, ...unpaidIrregular];

  // Calculate current month bounds
  const currentMonthStart = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1
  );
  const currentMonthEnd = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0
  );

  // Get next 12 months for projections
  const projectionStart = currentMonthStart;
  const projectionEnd = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 12,
    0
  );

  // Calculate current month allocation
  const currentMonthAllocation = await calculateMonthlyAllocation(
    activeRecurring,
    unpaidIrregular,
    incomeSources,
    currentMonthStart,
    currentMonthEnd,
    currentDate,
    settings
  );

  // Calculate dashboard summary
  const dashboard = await calculateDashboardSummary(
    activeRecurring,
    unpaidIrregular,
    incomeSources,
    currentDate,
    settings
  );

  // Generate 12-month projections
  const projections = generateProjectionAnalysis(
    incomeSources,
    activeRecurring,
    unpaidIrregular,
    currentMonthStart,
    12,
    0 // Starting balance
  );

  // Identify cash flow issues
  const issues = identifyCashFlowIssues(projections.monthlyProjections, 0);

  // Get allocation warnings
  const matches = matchExpensesToSalaries(
    allExpenses,
    incomeSources,
    projectionStart,
    projectionEnd,
    currentDate,
    settings?.minIdleDays ?? 0
  );
  const warnings = detectAllocationIssues(matches);

  return {
    currentMonth: currentMonthAllocation,
    dashboard,
    projections,
    issues,
    warnings,
  };
}

/**
 * Calculate monthly allocation for a specific month
 *
 * @param recurringExpenses - Active recurring expenses
 * @param irregularExpenses - Unpaid irregular expenses
 * @param incomeSources - Active income sources
 * @param monthStart - Start of month
 * @param monthEnd - End of month
 * @param currentDate - Current date
 * @param settings - Auto-scheduling settings
 * @returns Monthly allocation
 */
async function calculateMonthlyAllocation(
  recurringExpenses: RecurringExpense[],
  irregularExpenses: IrregularExpense[],
  incomeSources: Income[],
  monthStart: Date,
  monthEnd: Date,
  currentDate: Date,
  settings?: AutoSchedulingSettings
): Promise<MonthlyAllocation> {
  // Filter expenses for this month
  const monthExpenses = [
    ...recurringExpenses.filter((e) => e.nextDueDate >= monthStart && e.nextDueDate <= monthEnd),
    ...irregularExpenses.filter((e) => e.dueDate >= monthStart && e.dueDate <= monthEnd),
  ];

  // Calculate total income for month
  const salaryDates = getAllSalaryDates(incomeSources, monthStart, monthEnd);
  const totalIncome = salaryDates.reduce((sum, s) => sum + s.amount, 0);

  // Match expenses to salaries
  const matches = matchExpensesToSalaries(
    monthExpenses,
    incomeSources,
    monthStart,
    monthEnd,
    currentDate,
    settings?.minIdleDays ?? 0
  );

  // Assess risk
  const riskAssessments = assessExpensesRisk(matches);
  const riskSummary = getRiskSummary(riskAssessments);

  // Convert to ExpenseAllocation format
  const expenses: ExpenseAllocation[] = matches.map((match, index) => {
    const risk = riskAssessments[index];
    return {
      expenseId: match.expenseId,
      expenseLabel: match.expenseLabel,
      amount: match.expenseAmount,
      dueDate: match.dueDate,
      recommendedPaymentDate: match.recommendedPaymentDate,
      recommendedSalaryDate: match.matchedSalaryDate,
      recommendedIncomeId: match.matchedIncomeId,
      salaryAmount: match.salaryAmount,
      idleDays: match.idleDays,
      daysUntilDue: match.daysUntilDue,
      riskLevel: risk?.riskLevel ?? "low",
      status: risk?.status ?? "optimal",
      recommendation: risk?.recommendations[0],
    };
  });

  // Calculate totals
  const totalRequired = expenses.reduce((sum, e) => sum + e.amount, 0);
  const netAvailable = totalIncome - totalRequired;

  // Determine overall risk level
  let riskLevel: "low" | "medium" | "high" = "low";
  if (riskSummary.highRiskCount > 0 || riskSummary.atRiskCount > 3) {
    riskLevel = "high";
  } else if (riskSummary.mediumRiskCount > 2 || riskSummary.atRiskCount > 0) {
    riskLevel = "medium";
  }

  return {
    month: monthStart,
    totalIncome,
    totalRequired,
    netAvailable,
    riskLevel,
    expenses,
    atRiskCount: riskSummary.atRiskCount,
    surplusDeficit: netAvailable,
    allocationPercentage: totalIncome > 0 ? (totalRequired / totalIncome) * 100 : 0,
  };
}

/**
 * Calculate dashboard summary (FR5)
 *
 * @param recurringExpenses - Active recurring expenses
 * @param irregularExpenses - Unpaid irregular expenses
 * @param incomeSources - Active income sources
 * @param currentDate - Current date
 * @param settings - Auto-scheduling settings
 * @returns Dashboard summary
 */
async function calculateDashboardSummary(
  recurringExpenses: RecurringExpense[],
  irregularExpenses: IrregularExpense[],
  incomeSources: Income[],
  currentDate: Date,
  settings?: AutoSchedulingSettings
): Promise<DashboardSummary> {
  // Calculate total monthly income
  const activeIncome = incomeSources.filter((i) => i.isActive);
  const monthlyIncomeTotals = activeIncome.map((income) => {
    // Estimate monthly income based on frequency
    const frequencies: Record<string, number> = {
      weekly: 52 / 12,
      "bi-weekly": 26 / 12,
      "semi-monthly": 2,
      monthly: 1,
      quarterly: 1 / 3,
      variable: 1, // Assume monthly for variable
    };
    const multiplier = frequencies[income.frequency] ?? 1;
    return income.amount * multiplier;
  });
  const totalMonthlyIncome = monthlyIncomeTotals.reduce((sum, amount) => sum + amount, 0);

  // Calculate total required allocation (monthly reserve)
  let totalRequiredAllocation = calculateTotalMonthlyReserve(recurringExpenses);

  // Add irregular expenses prorated
  irregularExpenses
    .filter((e) => !e.isPaid)
    .forEach((expense) => {
      const amount =
        expense.amountType === "fixed"
          ? expense.amountFixed ?? 0
          : expense.amountEstimated ??
            ((expense.amountMin ?? 0) + (expense.amountMax ?? 0)) / 2;

      // Simple proration: divide by months until due (minimum 1 month)
      const monthsUntilDue = Math.max(
        1,
        Math.ceil(
          (expense.dueDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24 * 30)
        )
      );
      totalRequiredAllocation += amount / monthsUntilDue;
    });

  // Calculate net savings capacity
  const netSavingsCapacity = totalMonthlyIncome - totalRequiredAllocation;

  // Get upcoming payments (next 30 days)
  const upcomingPayments = calculateUpcomingPayments(
    recurringExpenses,
    irregularExpenses,
    activeIncome,
    currentDate,
    30
  );

  // Count at-risk bills
  const atRiskBillsCount = upcomingPayments.filter((p) => p.status === "at-risk").length;

  // Calculate current month allocation
  const currentMonthStart = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1
  );
  const currentMonthEnd = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0
  );
  const currentMonthAllocation = await calculateMonthlyAllocation(
    recurringExpenses,
    irregularExpenses,
    activeIncome,
    currentMonthStart,
    currentMonthEnd,
    currentDate,
    settings
  );

  return {
    totalMonthlyIncome,
    totalRequiredAllocation,
    netSavingsCapacity,
    atRiskBillsCount,
    upcomingPayments: upcomingPayments.slice(0, 5), // Top 5 upcoming
    currentMonthAllocation,
  };
}

/**
 * Calculate monthly reserve needed for all expenses (FR3)
 *
 * @param recurringExpenses - Array of recurring expenses
 * @param irregularExpenses - Array of irregular expenses (optional)
 * @param currentDate - Current date (for irregular expense proration)
 * @returns Total monthly reserve needed
 */
export function calculateMonthlyReserveNeeded(
  recurringExpenses: RecurringExpense[],
  irregularExpenses?: IrregularExpense[],
  currentDate: Date = new Date()
): number {
  // Recurring expenses
  const recurringTotal = calculateTotalMonthlyReserve(recurringExpenses);

  // Irregular expenses (optional)
  let irregularTotal = 0;
  if (irregularExpenses) {
    irregularExpenses
      .filter((e) => !e.isPaid)
      .forEach((expense) => {
        const amount =
          expense.amountType === "fixed"
            ? expense.amountFixed ?? 0
            : expense.amountEstimated ??
              ((expense.amountMin ?? 0) + (expense.amountMax ?? 0)) / 2;

        const monthsUntilDue = Math.max(
          1,
          Math.ceil(
            (expense.dueDate.getTime() - currentDate.getTime()) /
              (1000 * 60 * 60 * 24 * 30)
          )
        );
        irregularTotal += amount / monthsUntilDue;
      });
  }

  return recurringTotal + irregularTotal;
}

/**
 * Quick calculation for a single expense's monthly reserve
 *
 * @param expense - Recurring expense
 * @returns Monthly reserve amount
 */
export function getExpenseMonthlyReserve(expense: RecurringExpense): number {
  return calculateMonthlyReserve(expense);
}
