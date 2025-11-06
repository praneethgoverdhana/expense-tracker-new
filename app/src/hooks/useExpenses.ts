import { useApp } from "@/context/AppContext";
import type { RecurringExpense, IrregularExpense } from "@/types/expense";

/**
 * Hook for managing expenses (both recurring and irregular)
 */
export function useExpenses() {
  const {
    recurringExpenses,
    irregularExpenses,
    isLoading,
    error,
    addRecurringExpense,
    updateRecurringExpense,
    deleteRecurringExpense,
    addIrregularExpense,
    updateIrregularExpense,
    deleteIrregularExpense,
  } = useApp();

  // Combined expenses list
  const allExpenses = [...recurringExpenses, ...irregularExpenses];

  // Get active recurring expenses
  const activeRecurringExpenses = recurringExpenses.filter((e) => e.isActive);

  // Get unpaid irregular expenses
  const unpaidIrregularExpenses = irregularExpenses.filter((e) => !e.isPaid);

  // Get all active expenses (active recurring + unpaid irregular)
  const activeExpenses = [...activeRecurringExpenses, ...unpaidIrregularExpenses];

  // Count totals
  const totalRecurring = recurringExpenses.length;
  const totalIrregular = irregularExpenses.length;
  const totalExpenses = allExpenses.length;

  // Get expense by ID (searches both types)
  const getExpenseById = (id: string): RecurringExpense | IrregularExpense | undefined => {
    return allExpenses.find((e) => e.id === id);
  };

  // Filter by category (by category ID)
  const getExpensesByCategory = (categoryId: string) => {
    return allExpenses.filter((e) =>
      typeof e.category === 'string' ? e.category === categoryId : e.category?.id === categoryId
    );
  };

  // Filter by tags (by tag ID)
  const getExpensesByTag = (tagId: string) => {
    return allExpenses.filter((e) =>
      e.tags?.some((tag) => (typeof tag === 'string' ? tag === tagId : tag.id === tagId))
    );
  };

  return {
    // Data
    recurringExpenses,
    irregularExpenses,
    allExpenses,
    activeRecurringExpenses,
    unpaidIrregularExpenses,
    activeExpenses,

    // Counts
    totalRecurring,
    totalIrregular,
    totalExpenses,

    // UI State
    isLoading,
    error,

    // CRUD - Recurring
    addRecurringExpense,
    updateRecurringExpense,
    deleteRecurringExpense,

    // CRUD - Irregular
    addIrregularExpense,
    updateIrregularExpense,
    deleteIrregularExpense,

    // Helpers
    getExpenseById,
    getExpensesByCategory,
    getExpensesByTag,
  };
}
