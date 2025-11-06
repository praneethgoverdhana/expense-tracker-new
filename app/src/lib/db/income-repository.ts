/**
 * Income Repository - CRUD operations for income sources
 */

import { db } from "./schema";
import type { Income } from "@/types/income";

/**
 * Income Repository
 */
export class IncomeRepository {
  /**
   * Get all income sources
   */
  async getAll(): Promise<Income[]> {
    try {
      return await db.income.toArray();
    } catch (error) {
      console.error("Error fetching income sources:", error);
      throw new Error("Failed to fetch income sources");
    }
  }

  /**
   * Get active income sources only
   */
  async getActive(): Promise<Income[]> {
    try {
      return await db.income.where("isActive").equals(1).toArray();
    } catch (error) {
      console.error("Error fetching active income sources:", error);
      throw new Error("Failed to fetch active income sources");
    }
  }

  /**
   * Get a single income source by ID
   */
  async getById(id: string): Promise<Income | undefined> {
    try {
      return await db.income.get(id);
    } catch (error) {
      console.error("Error fetching income source by ID:", error);
      throw new Error("Failed to fetch income source");
    }
  }

  /**
   * Get income sources with payments in a date range
   */
  async getByDateRange(startDate: Date, endDate: Date): Promise<Income[]> {
    try {
      const allIncome = await this.getActive();

      // Filter income sources that have at least one salary date in the range
      return allIncome.filter((income) =>
        income.salaryDates.some((date) => date >= startDate && date <= endDate)
      );
    } catch (error) {
      console.error("Error fetching income sources by date range:", error);
      throw new Error("Failed to fetch income sources by date range");
    }
  }

  /**
   * Create a new income source
   */
  async create(income: Omit<Income, "id" | "createdAt" | "updatedAt">): Promise<string> {
    try {
      const now = new Date();
      const newIncome: Income = {
        ...income,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      };

      await db.income.add(newIncome);
      return newIncome.id;
    } catch (error) {
      console.error("Error creating income source:", error);
      throw new Error("Failed to create income source");
    }
  }

  /**
   * Update an existing income source
   */
  async update(id: string, updates: Partial<Omit<Income, "id" | "createdAt">>): Promise<void> {
    try {
      const existing = await this.getById(id);
      if (!existing) {
        throw new Error("Income source not found");
      }

      await db.income.update(id, {
        ...updates,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error updating income source:", error);
      throw new Error("Failed to update income source");
    }
  }

  /**
   * Delete an income source
   */
  async delete(id: string): Promise<void> {
    try {
      await db.income.delete(id);
    } catch (error) {
      console.error("Error deleting income source:", error);
      throw new Error("Failed to delete income source");
    }
  }

  /**
   * Search income sources by name
   */
  async search(query: string): Promise<Income[]> {
    try {
      const allIncome = await this.getAll();
      const lowerQuery = query.toLowerCase();
      return allIncome.filter((income) =>
        income.source.toLowerCase().includes(lowerQuery)
      );
    } catch (error) {
      console.error("Error searching income sources:", error);
      throw new Error("Failed to search income sources");
    }
  }

  /**
   * Add a salary date to an income source
   */
  async addSalaryDate(id: string, date: Date): Promise<void> {
    try {
      const income = await this.getById(id);
      if (!income) {
        throw new Error("Income source not found");
      }

      // Check if date already exists
      const dateExists = income.salaryDates.some(
        (existingDate) => existingDate.toISOString() === date.toISOString()
      );

      if (dateExists) {
        throw new Error("Salary date already exists");
      }

      // Add new date and sort
      const updatedDates = [...income.salaryDates, date].sort((a, b) => a.getTime() - b.getTime());

      await this.update(id, { salaryDates: updatedDates });
    } catch (error) {
      console.error("Error adding salary date:", error);
      throw new Error("Failed to add salary date");
    }
  }

  /**
   * Remove a salary date from an income source
   */
  async removeSalaryDate(id: string, date: Date): Promise<void> {
    try {
      const income = await this.getById(id);
      if (!income) {
        throw new Error("Income source not found");
      }

      const updatedDates = income.salaryDates.filter(
        (existingDate) => existingDate.toISOString() !== date.toISOString()
      );

      if (updatedDates.length === 0) {
        throw new Error("Cannot remove last salary date. At least one date is required.");
      }

      await this.update(id, { salaryDates: updatedDates });
    } catch (error) {
      console.error("Error removing salary date:", error);
      throw new Error("Failed to remove salary date");
    }
  }

  /**
   * Get total monthly income for a given month
   */
  async getMonthlyTotal(month: Date): Promise<number> {
    try {
      const monthStart = new Date(month.getFullYear(), month.getMonth(), 1);
      const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 0);

      const incomeSources = await this.getActive();
      let total = 0;

      for (const income of incomeSources) {
        const paymentsInMonth = income.salaryDates.filter(
          (date) => date >= monthStart && date <= monthEnd
        );
        total += paymentsInMonth.length * income.amount;
      }

      return total;
    } catch (error) {
      console.error("Error calculating monthly total:", error);
      throw new Error("Failed to calculate monthly total");
    }
  }
}

// Export singleton instance
export const incomeRepo = new IncomeRepository();
