"use client";

import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import type { RecurringExpense, IrregularExpense } from "@/types/expense";
import type { Income } from "@/types/income";
import type { CalculationResult } from "@/lib/calculations";
import {
  recurringExpenseRepo,
  irregularExpenseRepo,
} from "@/lib/db/expense-repository";
import { incomeRepo } from "@/lib/db/income-repository";
import { calculateAll } from "@/lib/calculations";

/**
 * App Context State
 */
interface AppState {
  // Data
  recurringExpenses: RecurringExpense[];
  irregularExpenses: IrregularExpense[];
  incomeSources: Income[];
  calculations: CalculationResult | null;

  // UI State
  isLoading: boolean;
  error: string | null;

  // CRUD Operations - Recurring Expenses
  addRecurringExpense: (expense: Omit<RecurringExpense, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  updateRecurringExpense: (id: string, expense: Partial<RecurringExpense>) => Promise<void>;
  deleteRecurringExpense: (id: string) => Promise<void>;

  // CRUD Operations - Irregular Expenses
  addIrregularExpense: (expense: Omit<IrregularExpense, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  updateIrregularExpense: (id: string, expense: Partial<IrregularExpense>) => Promise<void>;
  deleteIrregularExpense: (id: string) => Promise<void>;

  // CRUD Operations - Income
  addIncome: (income: Omit<Income, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  updateIncome: (id: string, income: Partial<Income>) => Promise<void>;
  deleteIncome: (id: string) => Promise<void>;

  // Calculations
  recalculate: () => Promise<void>;
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppState | undefined>(undefined);

/**
 * App Context Provider
 */
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [recurringExpenses, setRecurringExpenses] = useState<RecurringExpense[]>([]);
  const [irregularExpenses, setIrregularExpenses] = useState<IrregularExpense[]>([]);
  const [incomeSources, setIncomeSources] = useState<Income[]>([]);
  const [calculations, setCalculations] = useState<CalculationResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Load all data from IndexedDB
   */
  const refreshData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [recurring, irregular, income] = await Promise.all([
        recurringExpenseRepo.getAll(),
        irregularExpenseRepo.getAll(),
        incomeRepo.getAll(),
      ]);

      setRecurringExpenses(recurring);
      setIrregularExpenses(irregular);
      setIncomeSources(income);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load data";
      setError(message);
      console.error("Error loading data:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Recalculate all financial projections
   */
  const recalculate = useCallback(async () => {
    try {
      const result = await calculateAll(
        recurringExpenses,
        irregularExpenses,
        incomeSources
      );
      setCalculations(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Calculation failed";
      setError(message);
      console.error("Error calculating:", err);
    }
  }, [recurringExpenses, irregularExpenses, incomeSources]);

  /**
   * Initialize: Load data and calculate
   */
  useEffect(() => {
    refreshData();
  }, [refreshData]);

  /**
   * Auto-recalculate when data changes
   */
  useEffect(() => {
    if (!isLoading && (recurringExpenses.length > 0 || irregularExpenses.length > 0 || incomeSources.length > 0)) {
      recalculate();
    }
  }, [recurringExpenses, irregularExpenses, incomeSources, isLoading, recalculate]);

  // ==================== RECURRING EXPENSES ====================

  const addRecurringExpense = useCallback(async (expense: Omit<RecurringExpense, "id" | "createdAt" | "updatedAt">) => {
    try {
      setIsLoading(true);
      const id = await recurringExpenseRepo.create(expense);
      const newExpense = await recurringExpenseRepo.getById(id);
      if (newExpense) {
        setRecurringExpenses((prev) => [...prev, newExpense]);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to add expense";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateRecurringExpense = useCallback(async (id: string, expense: Partial<RecurringExpense>) => {
    try {
      setIsLoading(true);
      await recurringExpenseRepo.update(id, expense);
      const updated = await recurringExpenseRepo.getById(id);
      if (updated) {
        setRecurringExpenses((prev) =>
          prev.map((e) => (e.id === id ? updated : e))
        );
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update expense";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteRecurringExpense = useCallback(async (id: string) => {
    try {
      setIsLoading(true);
      await recurringExpenseRepo.delete(id);
      setRecurringExpenses((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete expense";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ==================== IRREGULAR EXPENSES ====================

  const addIrregularExpense = useCallback(async (expense: Omit<IrregularExpense, "id" | "createdAt" | "updatedAt">) => {
    try {
      setIsLoading(true);
      const id = await irregularExpenseRepo.create(expense);
      const newExpense = await irregularExpenseRepo.getById(id);
      if (newExpense) {
        setIrregularExpenses((prev) => [...prev, newExpense]);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to add expense";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateIrregularExpense = useCallback(async (id: string, expense: Partial<IrregularExpense>) => {
    try {
      setIsLoading(true);
      await irregularExpenseRepo.update(id, expense);
      const updated = await irregularExpenseRepo.getById(id);
      if (updated) {
        setIrregularExpenses((prev) =>
          prev.map((e) => (e.id === id ? updated : e))
        );
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update expense";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteIrregularExpense = useCallback(async (id: string) => {
    try {
      setIsLoading(true);
      await irregularExpenseRepo.delete(id);
      setIrregularExpenses((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete expense";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ==================== INCOME ====================

  const addIncome = useCallback(async (income: Omit<Income, "id" | "createdAt" | "updatedAt">) => {
    try {
      setIsLoading(true);
      const id = await incomeRepo.create(income);
      const newIncome = await incomeRepo.getById(id);
      if (newIncome) {
        setIncomeSources((prev) => [...prev, newIncome]);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to add income";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateIncome = useCallback(async (id: string, income: Partial<Income>) => {
    try {
      setIsLoading(true);
      await incomeRepo.update(id, income);
      const updated = await incomeRepo.getById(id);
      if (updated) {
        setIncomeSources((prev) =>
          prev.map((i) => (i.id === id ? updated : i))
        );
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update income";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteIncome = useCallback(async (id: string) => {
    try {
      setIsLoading(true);
      await incomeRepo.delete(id);
      setIncomeSources((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete income";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const value: AppState = {
    // Data
    recurringExpenses,
    irregularExpenses,
    incomeSources,
    calculations,

    // UI State
    isLoading,
    error,

    // CRUD - Recurring Expenses
    addRecurringExpense,
    updateRecurringExpense,
    deleteRecurringExpense,

    // CRUD - Irregular Expenses
    addIrregularExpense,
    updateIrregularExpense,
    deleteIrregularExpense,

    // CRUD - Income
    addIncome,
    updateIncome,
    deleteIncome,

    // Calculations
    recalculate,
    refreshData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/**
 * Hook to use App Context
 */
export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
