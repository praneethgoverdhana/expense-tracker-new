/**
 * Allocation and calculation result type definitions
 */

import type { RiskLevel, TrendDirection, Category } from "./common";

/**
 * Expense Allocation - Links an expense to a recommended salary date
 * This satisfies FR4: System links expense to optimal prior salary date
 */
export interface ExpenseAllocation {
  /** ID of the expense */
  expenseId: string;

  /** Display name of the expense */
  expenseLabel: string;

  /** Amount to be paid */
  amount: number;

  /** Original due date of the expense */
  dueDate: Date;

  /** Recommended date to make the payment */
  recommendedPaymentDate: Date;

  /** Salary date that will fund this payment */
  recommendedSalaryDate: Date;

  /** ID of the income source funding this */
  recommendedIncomeId: string;

  /** Amount of salary available from the linked income */
  salaryAmount: number;

  /** Days between salary date and payment date (idle days) */
  idleDays: number;

  /** Days until the expense is due */
  daysUntilDue: number;

  /** Risk level for this payment */
  riskLevel: RiskLevel;

  /** Status: optimal, early, late, at-risk */
  status: "optimal" | "early" | "late" | "at-risk";

  /** Explanation of the recommendation */
  recommendation?: string;
}

/**
 * Monthly Allocation - Complete calculation result for a given month
 * This satisfies FR3, FR5, FR6 requirements
 */
export interface MonthlyAllocation {
  /** Month this allocation is for */
  month: Date;

  /** Total income expected this month */
  totalIncome: number;

  /** Total required allocation (monthly reserve needed) */
  totalRequired: number;

  /** Net available after allocations (savings capacity) */
  netAvailable: number;

  /** Overall risk level for the month */
  riskLevel: RiskLevel;

  /** All expense allocations for this month */
  expenses: ExpenseAllocation[];

  /** Number of expenses at risk */
  atRiskCount: number;

  /** Surplus or deficit amount */
  surplusDeficit: number;

  /** Percentage of income allocated */
  allocationPercentage: number;
}

/**
 * Monthly Proration Result - Shows how an expense is prorated monthly
 * This satisfies FR3: Calculate proration logic
 */
export interface MonthlyProration {
  /** Original expense amount */
  originalAmount: number;

  /** Frequency of the expense */
  frequency: string;

  /** Monthly prorated amount */
  monthlyAmount: number;

  /** Formula used for calculation */
  formula: string;

  /** Example: "$1200 ÷ 12 = $100/mo" */
  explanation: string;
}

/**
 * Category Allocation Breakdown - For FR6 pie chart
 */
export interface CategoryAllocation {
  /** Category name */
  category: string;

  /** Total amount allocated to this category */
  amount: number;

  /** Percentage of total allocation */
  percentage: number;

  /** Color for chart display */
  color: string;
}

/**
 * Monthly Projection - For FR6 6-12 month timeline
 */
export interface MonthlyProjection {
  /** Month */
  month: Date;

  /** Expected income */
  income: number;

  /** Required allocation */
  required: number;

  /** Net savings */
  netSavings: number;

  /** Trend compared to previous month */
  trend: TrendDirection;

  /** Percentage change from previous month */
  trendPercentage: number;
}

/**
 * Cash Flow Projection - Complete projection for 6-12 months
 */
export interface CashFlowProjection {
  /** Starting balance */
  startingBalance: number;

  /** Month-by-month projections */
  months: MonthlyProjection[];

  /** Category breakdown */
  categoryBreakdown: CategoryAllocation[];

  /** Total income for period */
  totalIncome: number;

  /** Total required for period */
  totalRequired: number;

  /** Total net savings for period */
  totalNetSavings: number;

  /** Average monthly savings */
  averageMonthlySavings: number;
}

/**
 * Upcoming Payment - For FR5 dashboard display
 */
export interface UpcomingPayment {
  /** Expense ID */
  expenseId: string;

  /** Expense label */
  label: string;

  /** Amount */
  amount: number;

  /** Due date */
  dueDate: Date;

  /** Category */
  category?: Category;

  /** Recommended payment date */
  recommendedPaymentDate?: Date;

  /** Linked salary date */
  linkedSalaryDate?: Date;

  /** Status */
  status: "optimal" | "early" | "late" | "at-risk";

  /** Days until due */
  daysUntilDue: number;
}

/**
 * Dashboard Summary - For FR5 dashboard metrics
 */
export interface DashboardSummary {
  /** Total Monthly Income */
  totalMonthlyIncome: number;

  /** Total Required Allocation */
  totalRequiredAllocation: number;

  /** Net Savings Capacity */
  netSavingsCapacity: number;

  /** Number of at-risk bills */
  atRiskBillsCount: number;

  /** Upcoming payments (next 30 days) */
  upcomingPayments: UpcomingPayment[];

  /** Current month allocation */
  currentMonthAllocation: MonthlyAllocation;
}
