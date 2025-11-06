/**
 * Income type definitions
 */

import type { BaseEntity, IncomeFrequency, Tag } from "./common";

/**
 * Income Source - Represents a source of income with multiple payment dates
 * Examples: Primary Job, Freelance Work, Investment Returns
 */
export interface Income extends BaseEntity {
  /** Name/description of income source */
  source: string;

  /** Amount received per payment */
  amount: number;

  /** How often payments are received */
  frequency: IncomeFrequency;

  /**
   * Array of dates when salary/income is received
   * Supports multiple dates per month for bi-weekly and variable income
   * Example: [Date("2025-11-01"), Date("2025-11-15"), Date("2025-11-29")] for bi-weekly
   */
  salaryDates: Date[];

  /** Optional tags for organization */
  tags?: Tag[];

  /** Optional notes or description */
  notes?: string;

  /** Whether this income source is currently active */
  isActive: boolean;
}

/**
 * Income summary for a given time period
 */
export interface IncomeSummary {
  /** Total income for the period */
  totalIncome: number;

  /** Number of active income sources */
  activeSourcesCount: number;

  /** Number of payments in the period */
  paymentCount: number;

  /** Average income per month */
  averageMonthly: number;

  /** Next upcoming payment */
  nextPayment?: {
    source: string;
    amount: number;
    date: Date;
  };
}

/**
 * Income payment event for timeline/planner views
 */
export interface IncomePayment {
  /** ID of the income source */
  incomeId: string;

  /** Name of the income source */
  source: string;

  /** Payment amount */
  amount: number;

  /** Payment date */
  date: Date;

  /** Whether this payment has been received */
  isReceived: boolean;
}

/**
 * Helper to get all income payments for a given date range
 */
export function getIncomePaymentsInRange(
  income: Income[],
  startDate: Date,
  endDate: Date
): IncomePayment[] {
  const payments: IncomePayment[] = [];

  for (const source of income) {
    if (!source.isActive) continue;

    for (const date of source.salaryDates) {
      if (date >= startDate && date <= endDate) {
        payments.push({
          incomeId: source.id,
          source: source.source,
          amount: source.amount,
          date: date,
          isReceived: date < new Date(), // Past dates are considered received
        });
      }
    }
  }

  // Sort by date ascending
  return payments.sort((a, b) => a.date.getTime() - b.date.getTime());
}

/**
 * Helper to calculate total monthly income from all sources
 */
export function calculateMonthlyIncome(income: Income[], targetMonth: Date): number {
  const monthStart = new Date(targetMonth.getFullYear(), targetMonth.getMonth(), 1);
  const monthEnd = new Date(targetMonth.getFullYear(), targetMonth.getMonth() + 1, 0);

  const payments = getIncomePaymentsInRange(income, monthStart, monthEnd);
  return payments.reduce((total, payment) => total + payment.amount, 0);
}
