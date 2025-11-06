"use client";

import { useState, useMemo, useCallback } from "react";
import dynamic from "next/dynamic";
import { useApp } from "@/context/AppContext";
import { useSettings } from "@/context/SettingsContext";
import { useCalculations } from "@/hooks/useCalculations";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageSkeleton, CardSkeleton } from "@/components/ui/loading-skeleton";
import { ErrorMessage } from "@/components/ui/error-boundary";
import { useToast } from "@/hooks/useToast";
import { useIndexedDB } from "@/hooks/useIndexedDB";
import {
  DollarSign,
  TrendingUp,
  PiggyBank,
  AlertCircle,
  Download,
} from "lucide-react";
import { MainLayout } from "@/components/layout/MainLayout";

// Lazy load heavy chart components
const AllocationChart = dynamic(() => import("@/components/charts/AllocationChart").then(mod => ({ default: mod.AllocationChart })), {
  loading: () => <CardSkeleton />,
  ssr: false,
});

const CategoryBreakdown = dynamic(() => import("@/components/charts/CategoryBreakdown").then(mod => ({ default: mod.CategoryBreakdown })), {
  loading: () => <CardSkeleton />,
  ssr: false,
});

const ProjectionTable = dynamic(() => import("@/components/dashboard/ProjectionTable").then(mod => ({ default: mod.ProjectionTable })), {
  loading: () => <CardSkeleton />,
});

const UpcomingPayments = dynamic(() => import("@/components/dashboard/UpcomingPayments").then(mod => ({ default: mod.UpcomingPayments })), {
  loading: () => <CardSkeleton />,
});

const CalendarView = dynamic(() => import("@/components/dashboard/CalendarView").then(mod => ({ default: mod.CalendarView })), {
  loading: () => <CardSkeleton />,
});

export default function DashboardPage() {
  const { isLoading, error } = useApp();
  const { settings } = useSettings();
  const { dashboard, currentMonth, projections } = useCalculations();
  const { downloadBackup } = useIndexedDB();
  const { success, error: showError } = useToast();
  const [timeframe, setTimeframe] = useState<6 | 12>(6);

  // Get upcoming payments from dashboard (memoized)
  const upcomingPayments = useMemo(
    () => dashboard?.upcomingPayments || [],
    [dashboard?.upcomingPayments]
  );

  const handleExport = async () => {
    try {
      await downloadBackup();
      success("Data exported successfully");
    } catch (err) {
      showError("Failed to export data");
      console.error(err);
    }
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
          title="Failed to load dashboard"
          message={error}
          onRetry={() => window.location.reload()}
        />
      </MainLayout>
    );
  }

  if (!dashboard || !currentMonth || !projections) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
          <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
          <h2 className="text-2xl font-bold mb-2">No Data Available</h2>
          <p className="text-muted-foreground mb-4">
            Add some expenses and income to see your dashboard.
          </p>
          <Button onClick={() => (window.location.href = "/expenses")}>
            Add Expenses
          </Button>
        </div>
      </MainLayout>
    );
  }

  const currency = settings.general.currency;

  // Memoized currency formatter
  const formatCurrency = useCallback(
    (value: number) => {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(value);
    },
    [currency]
  );

  // Prepare category breakdown data from expenses (memoized)
  const categoryData = useMemo(() => {
    const data: Array<{ name: string; value: number; color: string }> = [];
    if (currentMonth?.expenses) {
      const categoryMap = new Map<string, number>();
      currentMonth.expenses.forEach((expense) => {
        const categoryName = expense.expenseLabel.split(" - ")[0] || "Other";
        const current = categoryMap.get(categoryName) || 0;
        categoryMap.set(categoryName, current + expense.amount);
      });
      categoryMap.forEach((value, name) => {
        data.push({ name, value, color: "" });
      });
    }
    return data;
  }, [currentMonth?.expenses]);

  // Get monthly projections array (memoized)
  const monthlyProjections = useMemo(
    () => projections?.monthlyProjections || [],
    [projections?.monthlyProjections]
  );

  return (
    <MainLayout>
      <div className="p-8 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground">
              Overview of your financial health
            </p>
          </div>
          <Button onClick={handleExport} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Data
          </Button>
        </div>

        {/* Metric Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            title="Total Monthly Income"
            value={formatCurrency(dashboard.totalMonthlyIncome)}
            icon={DollarSign}
            variant="success"
          />
          <MetricCard
            title="Required Allocation"
            value={formatCurrency(dashboard.totalRequiredAllocation)}
            icon={TrendingUp}
            variant="default"
          />
          <MetricCard
            title="Net Savings Capacity"
            value={formatCurrency(dashboard.netSavingsCapacity)}
            icon={PiggyBank}
            variant={dashboard.netSavingsCapacity >= 0 ? "success" : "danger"}
          />
          <MetricCard
            title="At-Risk Bills"
            value={dashboard.atRiskBillsCount}
            icon={AlertCircle}
            variant={dashboard.atRiskBillsCount > 0 ? "warning" : "success"}
            subtitle={
              dashboard.atRiskBillsCount > 0
                ? "Require immediate attention"
                : "All bills on track"
            }
          />
        </div>

        {/* Timeframe Selector */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Projection Timeframe:</span>
          <Button
            variant={timeframe === 6 ? "default" : "outline"}
            size="sm"
            onClick={() => setTimeframe(6)}
          >
            6 Months
          </Button>
          <Button
            variant={timeframe === 12 ? "default" : "outline"}
            size="sm"
            onClick={() => setTimeframe(12)}
          >
            12 Months
          </Button>
        </div>

        {/* Charts */}
        <div className="grid gap-6 md:grid-cols-2">
          <AllocationChart
            data={monthlyProjections}
            currency={currency}
            timeframe={timeframe}
          />
          {categoryData.length > 0 && (
            <CategoryBreakdown data={categoryData} currency={currency} />
          )}
        </div>

        {/* Projection Table */}
        <ProjectionTable
          data={monthlyProjections}
          currency={currency}
          timeframe={timeframe}
        />

        {/* Upcoming Payments and Calendar */}
        <Tabs defaultValue="list" className="w-full">
          <TabsList>
            <TabsTrigger value="list">List View</TabsTrigger>
            <TabsTrigger value="calendar">Calendar View</TabsTrigger>
          </TabsList>
          <TabsContent value="list" className="mt-6">
            <UpcomingPayments payments={upcomingPayments} currency={currency} />
          </TabsContent>
          <TabsContent value="calendar" className="mt-6">
            <CalendarView payments={upcomingPayments} currency={currency} />
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}
