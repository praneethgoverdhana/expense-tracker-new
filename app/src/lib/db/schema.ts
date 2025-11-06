/**
 * IndexedDB Schema Definition using Dexie
 * Database: expense-tracker
 * Version: 1
 */

import Dexie, { type EntityTable } from "dexie";
import type { Income } from "@/types/income";
import type { IrregularExpense, RecurringExpense } from "@/types/expense";
import type { Settings } from "@/types/settings";

/**
 * Database class extending Dexie
 */
export class ExpenseTrackerDB extends Dexie {
  // Define tables with TypeScript types
  recurringExpenses!: EntityTable<RecurringExpense, "id">;
  irregularExpenses!: EntityTable<IrregularExpense, "id">;
  income!: EntityTable<Income, "id">;
  settings!: EntityTable<Settings, "key">;

  constructor() {
    super("expense-tracker");

    // Define database schema
    this.version(1).stores({
      // Recurring Expenses table
      // Indexes: label, amount, frequency, nextDueDate, isActive
      recurringExpenses: "id, label, amount, frequency, nextDueDate, isActive, createdAt, updatedAt",

      // Irregular Expenses table
      // Indexes: label, dueDate, isPaid
      irregularExpenses: "id, label, dueDate, isPaid, createdAt, updatedAt",

      // Income table
      // Indexes: source, amount, isActive
      income: "id, source, amount, isActive, createdAt, updatedAt",

      // Settings table
      // Primary key: key (typically "user-settings")
      settings: "key, updatedAt",
    });
  }
}

/**
 * Single database instance (singleton pattern)
 */
export const db = new ExpenseTrackerDB();

/**
 * Initialize database with default settings if needed
 */
export async function initializeDatabase(): Promise<void> {
  try {
    // Check if settings exist
    const existingSettings = await db.settings.get("user-settings");

    if (!existingSettings) {
      // Import default settings
      const { DEFAULT_SETTINGS } = await import("@/types/settings");

      // Insert default settings
      await db.settings.add(DEFAULT_SETTINGS);

      console.log("✅ Database initialized with default settings");
    }
  } catch (error) {
    console.error("❌ Error initializing database:", error);
    throw error;
  }
}

/**
 * Clear all data from database (use with caution!)
 */
export async function clearAllData(): Promise<void> {
  try {
    await db.transaction("rw", db.recurringExpenses, db.irregularExpenses, db.income, async () => {
      await db.recurringExpenses.clear();
      await db.irregularExpenses.clear();
      await db.income.clear();
    });

    console.log("✅ All data cleared from database");
  } catch (error) {
    console.error("❌ Error clearing database:", error);
    throw error;
  }
}

/**
 * Export all data as JSON (for backup)
 */
export async function exportData(): Promise<{
  recurringExpenses: RecurringExpense[];
  irregularExpenses: IrregularExpense[];
  income: Income[];
  settings: Settings | undefined;
}> {
  try {
    const [recurringExpenses, irregularExpenses, income, settings] = await Promise.all([
      db.recurringExpenses.toArray(),
      db.irregularExpenses.toArray(),
      db.income.toArray(),
      db.settings.get("user-settings"),
    ]);

    return {
      recurringExpenses,
      irregularExpenses,
      income,
      settings,
    };
  } catch (error) {
    console.error("❌ Error exporting data:", error);
    throw error;
  }
}

/**
 * Import data from JSON (for restore)
 */
export async function importData(data: {
  recurringExpenses?: RecurringExpense[];
  irregularExpenses?: IrregularExpense[];
  income?: Income[];
  settings?: Settings;
}): Promise<void> {
  try {
    await db.transaction("rw", db.recurringExpenses, db.irregularExpenses, db.income, db.settings, async () => {
      // Clear existing data
      await db.recurringExpenses.clear();
      await db.irregularExpenses.clear();
      await db.income.clear();

      // Import new data
      if (data.recurringExpenses && data.recurringExpenses.length > 0) {
        await db.recurringExpenses.bulkAdd(data.recurringExpenses);
      }
      if (data.irregularExpenses && data.irregularExpenses.length > 0) {
        await db.irregularExpenses.bulkAdd(data.irregularExpenses);
      }
      if (data.income && data.income.length > 0) {
        await db.income.bulkAdd(data.income);
      }
      if (data.settings) {
        await db.settings.put(data.settings);
      }
    });

    console.log("✅ Data imported successfully");
  } catch (error) {
    console.error("❌ Error importing data:", error);
    throw error;
  }
}

/**
 * Get database statistics
 */
export async function getDatabaseStats(): Promise<{
  recurringExpensesCount: number;
  irregularExpensesCount: number;
  incomeSourcesCount: number;
  hasSettings: boolean;
}> {
  try {
    const [recurringCount, irregularCount, incomeCount, settings] = await Promise.all([
      db.recurringExpenses.count(),
      db.irregularExpenses.count(),
      db.income.count(),
      db.settings.get("user-settings"),
    ]);

    return {
      recurringExpensesCount: recurringCount,
      irregularExpensesCount: irregularCount,
      incomeSourcesCount: incomeCount,
      hasSettings: !!settings,
    };
  } catch (error) {
    console.error("❌ Error getting database stats:", error);
    throw error;
  }
}
