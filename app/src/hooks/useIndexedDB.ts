import { useState, useCallback } from "react";
import { db, clearAllData, exportData as exportDatabase, getDatabaseStats } from "@/lib/db/schema";

/**
 * Hook for IndexedDB operations
 * Provides database utilities like export, import, clear, stats
 */
export function useIndexedDB() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Export entire database to JSON
   */
  const exportData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await exportDatabase();
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Export failed";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Import data from JSON (full restore)
   */
  const importData = useCallback(async (data: string) => {
    try {
      setIsLoading(true);
      setError(null);

      const parsed = JSON.parse(data);

      // Clear existing data
      await clearAllData();

      // Import recurring expenses
      if (parsed.recurringExpenses && Array.isArray(parsed.recurringExpenses)) {
        for (const expense of parsed.recurringExpenses) {
          await db.recurringExpenses.add(expense);
        }
      }

      // Import irregular expenses
      if (parsed.irregularExpenses && Array.isArray(parsed.irregularExpenses)) {
        for (const expense of parsed.irregularExpenses) {
          await db.irregularExpenses.add(expense);
        }
      }

      // Import income sources
      if (parsed.income && Array.isArray(parsed.income)) {
        for (const income of parsed.income) {
          await db.income.add(income);
        }
      }

      // Import settings
      if (parsed.settings) {
        await db.settings.clear();
        await db.settings.add(parsed.settings);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Import failed";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Clear all data from database
   */
  const clearData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      await clearAllData();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Clear failed";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Get database statistics
   */
  const getStats = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const stats = await getDatabaseStats();
      return stats;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to get stats";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Download database as JSON file
   */
  const downloadBackup = useCallback(async () => {
    try {
      const data = await exportData();
      const jsonString = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonString], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `expense-tracker-backup-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Download failed";
      setError(message);
      throw err;
    }
  }, [exportData]);

  return {
    // State
    isLoading,
    error,

    // Operations
    exportData,
    importData,
    clearData,
    getStats,
    downloadBackup,
  };
}
