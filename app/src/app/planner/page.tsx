"use client";

import { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { MainLayout } from "@/components/layout/MainLayout";
import { useCalculations } from "@/hooks/useCalculations";
import { useIncome } from "@/hooks/useIncome";
import { useSettings } from "@/context/SettingsContext";
import { useToast } from "@/hooks/useToast";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageSkeleton } from "@/components/ui/loading-skeleton";
import { ErrorMessage } from "@/components/ui/error-boundary";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Calendar,
  Zap,
  Filter,
} from "lucide-react";
import type { IncomePayment } from "@/types/income";
import { CardSkeleton } from "@/components/ui/loading-skeleton";

// Lazy load heavy components
const Timeline = dynamic(() => import("@/components/planner/Timeline").then(mod => ({ default: mod.Timeline })), {
  loading: () => <CardSkeleton />,
});

const SmartSuggestions = dynamic(() => import("@/components/planner/SmartSuggestions").then(mod => ({ default: mod.SmartSuggestions })), {
  loading: () => <CardSkeleton />,
});

const CashFlowChart = dynamic(() => import("@/components/planner/CashFlowChart").then(mod => ({ default: mod.CashFlowChart })), {
  loading: () => <CardSkeleton />,
  ssr: false,
});

export default function PlannerPage() {
  const { calculations, isLoading, error } = useCalculations();
  const { getUpcomingSalaryDates } = useIncome();
  const { settings } = useSettings();
  const { info } = useToast();

  const [viewMode, setViewMode] = useState<"week" | "month">("month");
  const [riskFilter, setRiskFilter] = useState<"all" | "optimal" | "early" | "late" | "at-risk">("all");

  // Get salary payments for next 60 days
  const salaryPayments: IncomePayment[] = getUpcomingSalaryDates(60);

  // Get expense allocations from current month
  const allExpenses = calculations?.currentMonth.expenses || [];

  // Filter expenses by risk level
  const filteredExpenses = useMemo(() => {
    if (riskFilter === "all") return allExpenses;
    return allExpenses.filter(expense => expense.status === riskFilter);
  }, [allExpenses, riskFilter]);

  // Calculate cash flow metrics
  const totalIncome = calculations?.currentMonth.totalIncome || 0;
  const totalRequired = calculations?.currentMonth.totalRequired || 0;
  const netSavings = totalIncome - totalRequired;
  const dueThisMonth = allExpenses
    .filter(e => {
      const now = new Date();
      return (
        e.dueDate.getMonth() === now.getMonth() &&
        e.dueDate.getFullYear() === now.getFullYear()
      );
    })
    .reduce((sum, e) => sum + e.amount, 0);

  const handleAutoSchedule = () => {
    // Auto-schedule is already handled by the calculation engine
    // This button just shows a confirmation message
    info("Your payment schedule is already optimized based on your salary dates and risk tolerance.");
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: settings.general.currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  if (isLoading) {
    return (
      <MainLayout>
        <PageSkeleton />
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <ErrorMessage
          title="Failed to load planner"
          message={error}
          onRetry={() => window.location.reload()}
        />
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="p-8 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Payment Planner</h1>
            <p className="text-muted-foreground">
              Smart salary-to-expense matching with idle days optimization (FR4)
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={handleAutoSchedule} variant="default">
              <Zap className="h-4 w-4 mr-2" />
              Auto-Schedule
            </Button>
          </div>
        </div>

        {/* Cash Flow Summary Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            title="Current Balance"
            value={formatCurrency(0)} // Could be enhanced to track actual balance
            icon={DollarSign}
            variant="default"
          />
          <MetricCard
            title="Expected Income"
            value={formatCurrency(totalIncome)}
            icon={TrendingUp}
            variant="success"
          />
          <MetricCard
            title="Due This Month"
            value={formatCurrency(dueThisMonth)}
            icon={Calendar}
            variant="default"
          />
          <MetricCard
            title="Projected Balance"
            value={formatCurrency(netSavings)}
            icon={netSavings >= 0 ? TrendingUp : TrendingDown}
            variant={netSavings >= 0 ? "success" : "danger"}
          />
        </div>

        {/* Smart Suggestions */}
        <SmartSuggestions
          expenses={allExpenses}
          onApplyAll={handleAutoSchedule}
        />

        {/* View Controls */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as typeof viewMode)}>
            <TabsList>
              <TabsTrigger value="week">Week View</TabsTrigger>
              <TabsTrigger value="month">Month View</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Filter by Risk:</span>
            </div>
            <Select value={riskFilter} onValueChange={(v) => setRiskFilter(v as typeof riskFilter)}>
              <SelectTrigger className="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Payments</SelectItem>
                <SelectItem value="optimal">Optimal</SelectItem>
                <SelectItem value="early">Early</SelectItem>
                <SelectItem value="late">Late</SelectItem>
                <SelectItem value="at-risk">At-Risk</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Timeline View */}
        <div className="bg-white rounded-lg border-2 p-6">
          <h2 className="text-xl font-semibold mb-4">Payment Timeline</h2>
          <Timeline
            expenses={filteredExpenses}
            salaryPayments={salaryPayments}
            viewMode={viewMode}
          />
        </div>

        {/* Cash Flow Chart */}
        <div className="bg-white rounded-lg border-2 p-6">
          <CashFlowChart
            expenses={allExpenses}
            salaryPayments={salaryPayments}
            currency={settings.general.currency}
            startingBalance={0}
            months={2}
          />
        </div>

        {/* Payment Statistics */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="p-4 bg-green-50 border-2 border-green-200 rounded-lg">
            <h3 className="text-sm font-medium text-green-900 mb-1">Optimal Payments</h3>
            <p className="text-2xl font-bold text-green-600">
              {allExpenses.filter(e => e.status === "optimal").length}
            </p>
            <p className="text-xs text-green-700 mt-1">
              Best timing for cash flow
            </p>
          </div>

          <div className="p-4 bg-yellow-50 border-2 border-yellow-200 rounded-lg">
            <h3 className="text-sm font-medium text-yellow-900 mb-1">Early/Late Payments</h3>
            <p className="text-2xl font-bold text-yellow-600">
              {allExpenses.filter(e => e.status === "early" || e.status === "late").length}
            </p>
            <p className="text-xs text-yellow-700 mt-1">
              Could be optimized
            </p>
          </div>

          <div className="p-4 bg-red-50 border-2 border-red-200 rounded-lg">
            <h3 className="text-sm font-medium text-red-900 mb-1">At-Risk Payments</h3>
            <p className="text-2xl font-bold text-red-600">
              {allExpenses.filter(e => e.status === "at-risk").length}
            </p>
            <p className="text-xs text-red-700 mt-1">
              Require immediate attention
            </p>
          </div>
        </div>

        {/* Average Idle Days Display */}
        {allExpenses.length > 0 && (
          <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-blue-900 mb-1">
                  Average Idle Days
                </h3>
                <p className="text-xs text-blue-700">
                  Lower idle days mean better cash flow efficiency
                </p>
              </div>
              <p className="text-3xl font-bold text-blue-600">
                {Math.round(
                  allExpenses.reduce((sum, e) => sum + e.idleDays, 0) / allExpenses.length
                )} days
              </p>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
