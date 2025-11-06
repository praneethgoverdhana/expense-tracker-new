"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { MainLayout } from "@/components/layout/MainLayout";
import { useIncome } from "@/hooks/useIncome";
import { useSettings } from "@/context/SettingsContext";
import { useToast } from "@/hooks/useToast";
import { useDebounce } from "@/hooks/useDebounce";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { IncomeTable } from "@/components/income/IncomeTable";
import { IncomeForm } from "@/components/forms/IncomeForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageSkeleton } from "@/components/ui/loading-skeleton";
import { ErrorMessage } from "@/components/ui/error-boundary";
import {
  Plus,
  Search,
  DollarSign,
  Briefcase,
  CalendarDays,
} from "lucide-react";
import type { Income } from "@/types/income";
import { calculateMonthlyIncome } from "@/types/income";
import { CardSkeleton } from "@/components/ui/loading-skeleton";

// Lazy load chart component
const IncomeHistoryChart = dynamic(() => import("@/components/income/IncomeHistoryChart").then(mod => ({ default: mod.IncomeHistoryChart })), {
  loading: () => <CardSkeleton />,
  ssr: false,
});

export default function IncomePage() {
  const {
    incomeSources,
    activeIncomeSources,
    isLoading,
    error,
    addIncome,
    updateIncome,
    deleteIncome,
    getUpcomingSalaryDates,
  } = useIncome();

  const upcomingSalaryDates = getUpcomingSalaryDates(30);
  const { settings } = useSettings();
  const { success, error: showError } = useToast();

  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingIncome, setEditingIncome] = useState<Income | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const debouncedSearch = useDebounce(searchQuery, 300);

  // Filter income
  const filteredIncome = incomeSources.filter((source) => {
    // Status filter
    if (statusFilter === "active" && !source.isActive) return false;
    if (statusFilter === "inactive" && source.isActive) return false;

    // Search filter
    if (debouncedSearch) {
      const query = debouncedSearch.toLowerCase();
      if (!source.source.toLowerCase().includes(query)) return false;
    }

    return true;
  });

  // Calculate metrics
  const now = new Date();
  const currentMonthTotal = calculateMonthlyIncome(incomeSources, now);
  const paymentCountThisMonth = upcomingSalaryDates.filter(payment => {
    const date = new Date(payment.date);
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }).length;

  const handleAddIncome = async (
    data: Omit<Income, "id" | "createdAt" | "updatedAt">
  ) => {
    setIsSubmitting(true);
    try {
      await addIncome(data);
      success("Income source added successfully");
      setIsAddDialogOpen(false);
    } catch (err) {
      showError("Failed to add income source");
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateIncome = async (
    data: Omit<Income, "id" | "createdAt" | "updatedAt">
  ) => {
    if (!editingIncome) return;

    setIsSubmitting(true);
    try {
      await updateIncome(editingIncome.id, data as Partial<Income>);
      success("Income source updated successfully");
      setEditingIncome(null);
    } catch (err) {
      showError("Failed to update income source");
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;

    try {
      await deleteIncome(deletingId);
      success("Income source deleted");
      setDeletingId(null);
    } catch (err) {
      showError("Failed to delete income source");
      console.error(err);
    }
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
          title="Failed to load income sources"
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
            <h1 className="text-3xl font-bold">Income Sources</h1>
            <p className="text-muted-foreground">
              Manage income sources with multiple payment dates (FR2)
            </p>
          </div>
          <Button onClick={() => setIsAddDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Income Source
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            title="Total Monthly Income"
            value={formatCurrency(currentMonthTotal)}
            icon={DollarSign}
            variant="success"
          />
          <MetricCard
            title="Active Sources"
            value={activeIncomeSources.length}
            icon={Briefcase}
            variant="default"
          />
          <MetricCard
            title="Payments This Month"
            value={paymentCountThisMonth}
            icon={CalendarDays}
            variant="default"
          />
          <MetricCard
            title="Next Payment"
            value={
              upcomingSalaryDates.length > 0
                ? formatCurrency(upcomingSalaryDates[0]!.amount)
                : "$0"
            }
            icon={DollarSign}
            variant="default"
          />
        </div>

        {/* Income History Chart */}
        {incomeSources.length > 0 && (
          <div className="bg-white rounded-lg border-2 p-6">
            <IncomeHistoryChart
              income={incomeSources}
              currency={settings.general.currency}
              months={6}
            />
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Tabs
            value={statusFilter}
            onValueChange={(value) => setStatusFilter(value as typeof statusFilter)}
          >
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="active">Active</TabsTrigger>
              <TabsTrigger value="inactive">Inactive</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search income sources..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {/* Income Table */}
        <IncomeTable
          income={filteredIncome}
          currency={settings.general.currency}
          onEdit={setEditingIncome}
          onDelete={setDeletingId}
        />

        {/* Add Income Dialog */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Income Source</DialogTitle>
              <DialogDescription>
                Add a new income source with multiple payment dates (FR2)
              </DialogDescription>
            </DialogHeader>

            <div className="mt-6">
              <IncomeForm
                onSubmit={handleAddIncome}
                onCancel={() => setIsAddDialogOpen(false)}
                isLoading={isSubmitting}
              />
            </div>
          </DialogContent>
        </Dialog>

        {/* Edit Income Dialog */}
        <Dialog
          open={editingIncome !== null}
          onOpenChange={(open) => !open && setEditingIncome(null)}
        >
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Income Source</DialogTitle>
              <DialogDescription>
                Update the income source details
              </DialogDescription>
            </DialogHeader>

            <div className="mt-6">
              {editingIncome && (
                <IncomeForm
                  income={editingIncome}
                  onSubmit={handleUpdateIncome}
                  onCancel={() => setEditingIncome(null)}
                  isLoading={isSubmitting}
                />
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog
          open={deletingId !== null}
          onOpenChange={(open) => !open && setDeletingId(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the
                income source from your account.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MainLayout>
  );
}
