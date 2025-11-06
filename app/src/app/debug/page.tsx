"use client";

import { useState } from "react";
import { initializeDatabase, getDatabaseStats } from "@/lib/db/schema";
import { seedDatabaseIfEmpty, isDatabaseEmpty } from "@/lib/db/seed-data";
import {
  recurringExpenseRepo,
  irregularExpenseRepo,
} from "@/lib/db/expense-repository";
import { incomeRepo } from "@/lib/db/income-repository";
import { settingsRepo } from "@/lib/db/settings-repository";

interface TestResult {
  name: string;
  status: "success" | "error" | "pending";
  message: string;
  duration?: number;
}

export default function DebugPage() {
  const [results, setResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [dbStats, setDbStats] = useState<any>(null);

  const addResult = (result: TestResult) => {
    setResults((prev) => [...prev, result]);
  };

  const runTests = async () => {
    setIsRunning(true);
    setResults([]);

    try {
      // Test 1: Initialize Database
      const start1 = Date.now();
      await initializeDatabase();
      addResult({
        name: "Initialize Database",
        status: "success",
        message: "Database initialized successfully",
        duration: Date.now() - start1,
      });

      // Test 2: Check if database is empty
      const start2 = Date.now();
      const isEmpty = await isDatabaseEmpty();
      addResult({
        name: "Check Database Empty",
        status: "success",
        message: `Database is ${isEmpty ? "empty" : "not empty"}`,
        duration: Date.now() - start2,
      });

      // Test 3: Seed database if empty
      const start3 = Date.now();
      await seedDatabaseIfEmpty();
      addResult({
        name: "Seed Database",
        status: "success",
        message: isEmpty ? "Database seeded with sample data" : "Database already has data",
        duration: Date.now() - start3,
      });

      // Test 4: Get database stats
      const start4 = Date.now();
      const stats = await getDatabaseStats();
      setDbStats(stats);
      addResult({
        name: "Get Database Stats",
        status: "success",
        message: `Retrieved stats: ${stats.recurringExpensesCount} recurring, ${stats.irregularExpensesCount} irregular, ${stats.incomeSourcesCount} income`,
        duration: Date.now() - start4,
      });

      // Test 5: Read all recurring expenses
      const start5 = Date.now();
      const allRecurring = await recurringExpenseRepo.getAll();
      addResult({
        name: "Read All Recurring Expenses",
        status: "success",
        message: `Found ${allRecurring.length} recurring expenses`,
        duration: Date.now() - start5,
      });

      // Test 6: Read active recurring expenses
      const start6 = Date.now();
      const activeRecurring = await recurringExpenseRepo.getActive();
      addResult({
        name: "Read Active Recurring Expenses",
        status: "success",
        message: `Found ${activeRecurring.length} active recurring expenses`,
        duration: Date.now() - start6,
      });

      // Test 7: Create a new recurring expense
      const start7 = Date.now();
      const newRecurringId = await recurringExpenseRepo.create({
        label: "Test Recurring Expense",
        amount: 99.99,
        frequency: "monthly",
        nextDueDate: new Date(2025, 11, 1),
        category: { id: "other", name: "Other", icon: "📌", color: "#6b7280" },
        tags: [],
        notes: "Test expense for CRUD operations",
        isActive: true,
      });
      addResult({
        name: "Create Recurring Expense",
        status: "success",
        message: `Created recurring expense with ID: ${newRecurringId.substring(0, 8)}...`,
        duration: Date.now() - start7,
      });

      // Test 8: Read the created expense
      const start8 = Date.now();
      const createdExpense = await recurringExpenseRepo.getById(newRecurringId);
      if (!createdExpense) {
        throw new Error("Failed to read created expense");
      }
      addResult({
        name: "Read Created Expense",
        status: "success",
        message: `Read expense: ${createdExpense.label}`,
        duration: Date.now() - start8,
      });

      // Test 9: Update the created expense
      const start9 = Date.now();
      await recurringExpenseRepo.update(newRecurringId, {
        amount: 149.99,
        notes: "Updated test expense",
      });
      const updatedExpense = await recurringExpenseRepo.getById(newRecurringId);
      if (!updatedExpense || updatedExpense.amount !== 149.99) {
        throw new Error("Failed to update expense");
      }
      addResult({
        name: "Update Expense",
        status: "success",
        message: `Updated expense amount to $${updatedExpense.amount}`,
        duration: Date.now() - start9,
      });

      // Test 10: Search expenses
      const start10 = Date.now();
      const searchResults = await recurringExpenseRepo.search("test");
      addResult({
        name: "Search Expenses",
        status: "success",
        message: `Found ${searchResults.length} expenses matching "test"`,
        duration: Date.now() - start10,
      });

      // Test 11: Delete the created expense
      const start11 = Date.now();
      await recurringExpenseRepo.delete(newRecurringId);
      const deletedExpense = await recurringExpenseRepo.getById(newRecurringId);
      if (deletedExpense) {
        throw new Error("Failed to delete expense");
      }
      addResult({
        name: "Delete Expense",
        status: "success",
        message: "Successfully deleted test expense",
        duration: Date.now() - start11,
      });

      // Test 12: Test irregular expenses
      const start12 = Date.now();
      const allIrregular = await irregularExpenseRepo.getAll();
      addResult({
        name: "Read All Irregular Expenses",
        status: "success",
        message: `Found ${allIrregular.length} irregular expenses`,
        duration: Date.now() - start12,
      });

      // Test 13: Create irregular expense
      const start13 = Date.now();
      const newIrregularId = await irregularExpenseRepo.create({
        label: "Test Irregular Expense",
        amountType: "range",
        amountMin: 100,
        amountMax: 200,
        amountEstimated: 150,
        dueDate: new Date(2025, 11, 15),
        category: { id: "other", name: "Other", icon: "📌", color: "#6b7280" },
        tags: [],
        notes: "Test irregular expense",
        isPaid: false,
      });
      addResult({
        name: "Create Irregular Expense",
        status: "success",
        message: `Created irregular expense with ID: ${newIrregularId.substring(0, 8)}...`,
        duration: Date.now() - start13,
      });

      // Test 14: Mark as paid
      const start14 = Date.now();
      await irregularExpenseRepo.markAsPaid(newIrregularId);
      const paidExpense = await irregularExpenseRepo.getById(newIrregularId);
      if (!paidExpense || !paidExpense.isPaid) {
        throw new Error("Failed to mark expense as paid");
      }
      addResult({
        name: "Mark Expense as Paid",
        status: "success",
        message: "Successfully marked irregular expense as paid",
        duration: Date.now() - start14,
      });

      // Test 15: Delete irregular expense
      const start15 = Date.now();
      await irregularExpenseRepo.delete(newIrregularId);
      addResult({
        name: "Delete Irregular Expense",
        status: "success",
        message: "Successfully deleted test irregular expense",
        duration: Date.now() - start15,
      });

      // Test 16: Test income operations
      const start16 = Date.now();
      const allIncome = await incomeRepo.getAll();
      addResult({
        name: "Read All Income",
        status: "success",
        message: `Found ${allIncome.length} income sources`,
        duration: Date.now() - start16,
      });

      // Test 17: Create income
      const start17 = Date.now();
      const newIncomeId = await incomeRepo.create({
        source: "Test Income Source",
        amount: 1000,
        frequency: "monthly",
        salaryDates: [new Date(2025, 11, 1)],
        tags: [],
        notes: "Test income",
        isActive: true,
      });
      addResult({
        name: "Create Income",
        status: "success",
        message: `Created income with ID: ${newIncomeId.substring(0, 8)}...`,
        duration: Date.now() - start17,
      });

      // Test 18: Add salary date
      const start18 = Date.now();
      await incomeRepo.addSalaryDate(newIncomeId, new Date(2025, 11, 15));
      const incomeWithDates = await incomeRepo.getById(newIncomeId);
      if (!incomeWithDates || incomeWithDates.salaryDates.length !== 2) {
        throw new Error("Failed to add salary date");
      }
      addResult({
        name: "Add Salary Date",
        status: "success",
        message: `Added salary date. Now has ${incomeWithDates.salaryDates.length} dates`,
        duration: Date.now() - start18,
      });

      // Test 19: Get monthly total
      const start19 = Date.now();
      const monthlyTotal = await incomeRepo.getMonthlyTotal(new Date(2025, 10, 1));
      addResult({
        name: "Get Monthly Total",
        status: "success",
        message: `Total income for November 2025: $${monthlyTotal.toFixed(2)}`,
        duration: Date.now() - start19,
      });

      // Test 20: Delete income
      const start20 = Date.now();
      await incomeRepo.delete(newIncomeId);
      addResult({
        name: "Delete Income",
        status: "success",
        message: "Successfully deleted test income",
        duration: Date.now() - start20,
      });

      // Test 21: Test settings
      const start21 = Date.now();
      const settings = await settingsRepo.get();
      addResult({
        name: "Read Settings",
        status: "success",
        message: `Settings loaded with ${settings.categories.length} categories and ${settings.tags.length} tags`,
        duration: Date.now() - start21,
      });

      // Test 22: Test category operations
      const start22 = Date.now();
      const categories = await settingsRepo.getCategories();
      addResult({
        name: "Get Categories",
        status: "success",
        message: `Found ${categories.length} categories`,
        duration: Date.now() - start22,
      });

      // Test 23: Add category
      const start23 = Date.now();
      const newCategoryId = await settingsRepo.addCategory({
        name: "Test Category",
        icon: "🧪",
        color: "#ff00ff",
      });
      addResult({
        name: "Add Category",
        status: "success",
        message: `Created category with ID: ${newCategoryId.substring(0, 8)}...`,
        duration: Date.now() - start23,
      });

      // Test 24: Delete category
      const start24 = Date.now();
      await settingsRepo.deleteCategory(newCategoryId);
      addResult({
        name: "Delete Category",
        status: "success",
        message: "Successfully deleted test category",
        duration: Date.now() - start24,
      });

      // Test 25: Final stats
      const finalStats = await getDatabaseStats();
      setDbStats(finalStats);
      addResult({
        name: "Final Database Stats",
        status: "success",
        message: `Final counts: ${finalStats.recurringExpensesCount} recurring, ${finalStats.irregularExpensesCount} irregular, ${finalStats.incomeSourcesCount} income`,
        duration: 0,
      });
    } catch (error) {
      addResult({
        name: "Error",
        status: "error",
        message: error instanceof Error ? error.message : "Unknown error occurred",
      });
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="container mx-auto p-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">Database CRUD Testing</h1>

      <div className="mb-6 p-4 bg-muted rounded-lg">
        <h2 className="text-xl font-semibold mb-2">Database Statistics</h2>
        {dbStats ? (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Recurring Expenses</p>
              <p className="text-2xl font-bold">{dbStats.recurringExpensesCount}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Irregular Expenses</p>
              <p className="text-2xl font-bold">{dbStats.irregularExpensesCount}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Income Sources</p>
              <p className="text-2xl font-bold">{dbStats.incomeSourcesCount}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Settings Configured</p>
              <p className="text-2xl font-bold">{dbStats.hasSettings ? "Yes" : "No"}</p>
            </div>
          </div>
        ) : (
          <p className="text-muted-foreground">Run tests to see database statistics</p>
        )}
      </div>

      <button
        onClick={runTests}
        disabled={isRunning}
        className="mb-6 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold disabled:opacity-50 hover:opacity-90 transition-opacity"
      >
        {isRunning ? "Running Tests..." : "Run All Tests"}
      </button>

      <div className="space-y-2">
        {results.length === 0 && !isRunning && (
          <p className="text-muted-foreground">Click "Run All Tests" to start testing</p>
        )}

        {results.map((result, index) => (
          <div
            key={index}
            className={`p-4 rounded-lg border-l-4 ${
              result.status === "success"
                ? "bg-green-50 border-green-500"
                : result.status === "error"
                  ? "bg-red-50 border-red-500"
                  : "bg-gray-50 border-gray-500"
            }`}
          >
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold">
                  {result.status === "success" ? "✅" : result.status === "error" ? "❌" : "⏳"}{" "}
                  {result.name}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">{result.message}</p>
              </div>
              {result.duration !== undefined && (
                <span className="text-xs text-muted-foreground">{result.duration}ms</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {isRunning && (
        <div className="mt-4 flex items-center justify-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      )}
    </div>
  );
}
