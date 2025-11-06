import { useApp } from "@/context/AppContext";

/**
 * Hook for accessing calculation results
 */
export function useCalculations() {
  const { calculations, isLoading, error, recalculate } = useApp();

  // Dashboard summary
  const dashboard = calculations?.dashboard ?? null;

  // Current month allocation
  const currentMonth = calculations?.currentMonth ?? null;

  // 12-month projections
  const projections = calculations?.projections ?? null;

  // Cash flow issues
  const issues = calculations?.issues ?? [];

  // Allocation warnings
  const warnings = calculations?.warnings ?? [];

  // Has calculations
  const hasCalculations = calculations !== null;

  // Summary metrics
  const metrics = dashboard
    ? {
        totalMonthlyIncome: dashboard.totalMonthlyIncome,
        totalRequiredAllocation: dashboard.totalRequiredAllocation,
        netSavingsCapacity: dashboard.netSavingsCapacity,
        atRiskBillsCount: dashboard.atRiskBillsCount,
      }
    : null;

  // Risk summary
  const riskSummary = currentMonth
    ? {
        riskLevel: currentMonth.riskLevel,
        atRiskCount: currentMonth.atRiskCount,
        totalIncome: currentMonth.totalIncome,
        totalRequired: currentMonth.totalRequired,
        netAvailable: currentMonth.netAvailable,
      }
    : null;

  // Projection summary
  const projectionSummary = projections
    ? {
        totalIncome: projections.totalIncome,
        totalExpenses: projections.totalExpenses,
        netCashFlow: projections.netCashFlow,
        averageMonthlyIncome: projections.averageMonthlyIncome,
        averageMonthlyExpenses: projections.averageMonthlyExpenses,
        trend: projections.trend,
      }
    : null;

  return {
    // Data
    calculations,
    dashboard,
    currentMonth,
    projections,
    issues,
    warnings,

    // Summary
    metrics,
    riskSummary,
    projectionSummary,

    // State
    hasCalculations,
    isLoading,
    error,

    // Actions
    recalculate,
  };
}
