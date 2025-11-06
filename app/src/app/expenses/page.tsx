"use client";

import { useState } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { useExpenses } from "@/hooks/useExpenses";
import { useSettings } from "@/context/SettingsContext";
import { useToast } from "@/hooks/useToast";
import { useDebounce } from "@/hooks/useDebounce";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { ExpenseTable } from "@/components/expenses/ExpenseTable";
import { RecurringExpenseForm } from "@/components/forms/RecurringExpenseForm";
import { IrregularExpenseForm } from "@/components/forms/IrregularExpenseForm";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageSkeleton } from "@/components/ui/loading-skeleton";
import { ErrorMessage } from "@/components/ui/error-boundary";
import {
  Plus,
  Search,
  DollarSign,
  Repeat,
  Calendar,
  Download,
} from "lucide-react";
import type { RecurringExpense, IrregularExpense } from "@/types/expense";
import { isRecurringExpense } from "@/types/expense";
import { calculateProration } from "@/lib/calculations/proration";

export default function ExpensesPage() {
  const {
    allExpenses,
    totalRecurring,
    totalIrregular,
    totalExpenses,
    isLoading,
    error,
    addRecurringExpense,
    updateRecurringExpense,
    deleteRecurringExpense,
    addIrregularExpense,
    updateIrregularExpense,
    deleteIrregularExpense,
  } = useExpenses();
  const { settings } = useSettings();
  const { success, error: showError } = useToast();

  const [expenseType, setExpenseType] = useState<"all" | "recurring" | "irregular">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [addExpenseType, setAddExpenseType] = useState<"recurring" | "irregular">("recurring");
  const [editingExpense, setEditingExpense] = useState<RecurringExpense | IrregularExpense | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const debouncedSearch = useDebounce(searchQuery, 300);

  // Filter expenses
  const filteredExpenses = allExpenses.filter((expense) => {
    // Type filter
    if (expenseType === "recurring" && !isRecurringExpense(expense)) return false;
    if (expenseType === "irregular" && isRecurringExpense(expense)) return false;

    // Search filter
    if (debouncedSearch) {
      const query = debouncedSearch.toLowerCase();
      if (!expense.label.toLowerCase().includes(query)) return false;
    }

    // Category filter
    if (categoryFilter !== "all") {
      const expenseCategory =
        typeof expense.category === "string"
          ? expense.category
          : expense.category?.id;
      if (expenseCategory !== categoryFilter) return false;
    }

    return true;
  });

  // Calculate total monthly allocation
  const totalMonthlyAllocation = allExpenses.reduce((sum, expense) => {
    if (isRecurringExpense(expense)) {
      const proration = calculateProration(
        expense.amount,
        expense.frequency,
        expense.customFrequencyMonths
      );
      return sum + proration.monthlyAmount;
    }
    // For irregular expenses, use estimated or fixed amount
    const irregularAmount = expense.amountEstimated || expense.amountFixed ||
      (expense.amountMin && expense.amountMax ? (expense.amountMin + expense.amountMax) / 2 : 0);
    return sum + irregularAmount;
  }, 0);

  const handleAddExpense = async (
    data: Omit<RecurringExpense | IrregularExpense, "id" | "createdAt" | "updatedAt">
  ) => {
    setIsSubmitting(true);
    try {
      if (addExpenseType === "recurring") {
        await addRecurringExpense(data as Omit<RecurringExpense, "id" | "createdAt" | "updatedAt">);
        success("Recurring expense added successfully");
      } else {
        await addIrregularExpense(data as Omit<IrregularExpense, "id" | "createdAt" | "updatedAt">);
        success("Irregular expense added successfully");
      }
      setIsAddDialogOpen(false);
    } catch (err) {
      showError("Failed to add expense");
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateExpense = async (
    data: Omit<RecurringExpense | IrregularExpense, "id" | "createdAt" | "updatedAt">
  ) => {
    if (!editingExpense) return;

    setIsSubmitting(true);
    try {
      if (isRecurringExpense(editingExpense)) {
        await updateRecurringExpense(editingExpense.id, data as Partial<RecurringExpense>);
        success("Recurring expense updated successfully");
      } else {
        await updateIrregularExpense(editingExpense.id, data as Partial<IrregularExpense>);
        success("Irregular expense updated successfully");
      }
      setEditingExpense(null);
    } catch (err) {
      showError("Failed to update expense");
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;

    try {
      const expense = allExpenses.find((e) => e.id === deletingId);
      if (!expense) return;

      if (isRecurringExpense(expense)) {
        await deleteRecurringExpense(deletingId);
        success("Recurring expense deleted");
      } else {
        await deleteIrregularExpense(deletingId);
        success("Irregular expense deleted");
      }
      setDeletingId(null);
    } catch (err) {
      showError("Failed to delete expense");
      console.error(err);
    }
  };

  const handleExportCSV = () => {
    const headers = ["Name", "Type", "Amount", "Frequency", "Monthly", "Category", "Status"];
    const rows = allExpenses.map((expense) => {
      const isRecurring = isRecurringExpense(expense);
      let expenseAmount: number;
      let monthlyAmount: number;

      if (isRecurring) {
        expenseAmount = expense.amount;
        monthlyAmount = calculateProration(
          expense.amount,
          expense.frequency,
          expense.customFrequencyMonths
        ).monthlyAmount;
      } else {
        expenseAmount = expense.amountFixed || expense.amountEstimated ||
          (expense.amountMin && expense.amountMax ? (expense.amountMin + expense.amountMax) / 2 : 0);
        monthlyAmount = expenseAmount;
      }

      const expenseCategory = expense.category;
      let categoryName = "";
      if (expenseCategory) {
        if (typeof expenseCategory === "string") {
          categoryName = settings.categories.find((c) => c.id === expenseCategory)?.name || "";
        } else {
          categoryName = expenseCategory.name;
        }
      }

      return [
        expense.label,
        isRecurring ? "Recurring" : "Irregular",
        expenseAmount.toString(),
        isRecurring
          ? expense.frequency === "custom"
            ? `Every ${expense.customFrequencyMonths} months`
            : expense.frequency
          : "One-time",
        monthlyAmount.toString(),
        categoryName,
        isRecurring
          ? expense.isActive
            ? "Active"
            : "Inactive"
          : expense.isPaid
          ? "Paid"
          : "Unpaid",
      ];
    });

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `expenses-${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    success("Expenses exported to CSV");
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
          title="Failed to load expenses"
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
            <h1 className="text-3xl font-bold">Expenses</h1>
            <p className="text-muted-foreground">
              Manage recurring and irregular expenses
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={handleExportCSV}>
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Expense
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            title="Total Expenses"
            value={totalExpenses}
            icon={DollarSign}
            variant="default"
          />
          <MetricCard
            title="Recurring Expenses"
            value={totalRecurring}
            icon={Repeat}
            variant="default"
          />
          <MetricCard
            title="Irregular Expenses"
            value={totalIrregular}
            icon={Calendar}
            variant="default"
          />
          <MetricCard
            title="Monthly Allocation"
            value={formatCurrency(totalMonthlyAllocation)}
            icon={DollarSign}
            variant="success"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Tabs
            value={expenseType}
            onValueChange={(value) => setExpenseType(value as typeof expenseType)}
          >
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="recurring">Recurring</TabsTrigger>
              <TabsTrigger value="irregular">Irregular</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex-1 flex gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search expenses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {settings.categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Expenses Table */}
        <ExpenseTable
          expenses={filteredExpenses}
          currency={settings.general.currency}
          onEdit={setEditingExpense}
          onDelete={setDeletingId}
        />

        {/* Add Expense Dialog */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Expense</DialogTitle>
              <DialogDescription>
                Add a new recurring or irregular expense to your tracker
              </DialogDescription>
            </DialogHeader>

            <Tabs
              value={addExpenseType}
              onValueChange={(value) =>
                setAddExpenseType(value as typeof addExpenseType)
              }
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="recurring">Recurring</TabsTrigger>
                <TabsTrigger value="irregular">Irregular</TabsTrigger>
              </TabsList>

              <div className="mt-6">
                {addExpenseType === "recurring" ? (
                  <RecurringExpenseForm
                    onSubmit={handleAddExpense}
                    onCancel={() => setIsAddDialogOpen(false)}
                    isLoading={isSubmitting}
                  />
                ) : (
                  <IrregularExpenseForm
                    onSubmit={handleAddExpense}
                    onCancel={() => setIsAddDialogOpen(false)}
                    isLoading={isSubmitting}
                  />
                )}
              </div>
            </Tabs>
          </DialogContent>
        </Dialog>

        {/* Edit Expense Dialog */}
        <Dialog
          open={editingExpense !== null}
          onOpenChange={(open) => !open && setEditingExpense(null)}
        >
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Expense</DialogTitle>
              <DialogDescription>
                Update the expense details
              </DialogDescription>
            </DialogHeader>

            <div className="mt-6">
              {editingExpense &&
                (isRecurringExpense(editingExpense) ? (
                  <RecurringExpenseForm
                    expense={editingExpense}
                    onSubmit={handleUpdateExpense}
                    onCancel={() => setEditingExpense(null)}
                    isLoading={isSubmitting}
                  />
                ) : (
                  <IrregularExpenseForm
                    expense={editingExpense}
                    onSubmit={handleUpdateExpense}
                    onCancel={() => setEditingExpense(null)}
                    isLoading={isSubmitting}
                  />
                ))}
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
                expense from your account.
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
