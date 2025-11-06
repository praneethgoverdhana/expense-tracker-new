import { useApp } from "@/context/AppContext";
import type { Income } from "@/types/income";

/**
 * Hook for managing income sources
 */
export function useIncome() {
  const {
    incomeSources,
    isLoading,
    error,
    addIncome,
    updateIncome,
    deleteIncome,
  } = useApp();

  // Get active income sources
  const activeIncomeSources = incomeSources.filter((i) => i.isActive);

  // Count totals
  const totalIncomeSources = incomeSources.length;
  const activeIncomeSourcesCount = activeIncomeSources.length;

  // Calculate total monthly income (estimated)
  const totalMonthlyIncome = activeIncomeSources.reduce((sum, income) => {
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
    return sum + income.amount * multiplier;
  }, 0);

  // Get income by ID
  const getIncomeById = (id: string): Income | undefined => {
    return incomeSources.find((i) => i.id === id);
  };

  // Get next salary date for an income source
  const getNextSalaryDate = (incomeId: string): Date | undefined => {
    const income = getIncomeById(incomeId);
    if (!income) return undefined;

    const now = new Date();
    const futureDates = income.salaryDates
      .filter((date) => date > now)
      .sort((a, b) => a.getTime() - b.getTime());

    return futureDates[0];
  };

  // Get all upcoming salary dates (next 30 days)
  const getUpcomingSalaryDates = (days: number = 30) => {
    const now = new Date();
    const future = new Date();
    future.setDate(future.getDate() + days);

    const upcoming: Array<{
      incomeId: string;
      source: string;
      amount: number;
      date: Date;
      isReceived: boolean;
    }> = [];

    activeIncomeSources.forEach((income) => {
      income.salaryDates
        .filter((date) => date >= now && date <= future)
        .forEach((date) => {
          upcoming.push({
            incomeId: income.id,
            source: income.source,
            amount: income.amount,
            date,
            isReceived: date < now,
          });
        });
    });

    return upcoming.sort((a, b) => a.date.getTime() - b.date.getTime());
  };

  return {
    // Data
    incomeSources,
    activeIncomeSources,

    // Counts
    totalIncomeSources,
    activeIncomeSourcesCount,
    totalMonthlyIncome,

    // UI State
    isLoading,
    error,

    // CRUD
    addIncome,
    updateIncome,
    deleteIncome,

    // Helpers
    getIncomeById,
    getNextSalaryDate,
    getUpcomingSalaryDates,
  };
}
