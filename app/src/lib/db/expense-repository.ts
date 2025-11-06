/**
 * Expense Repository - CRUD operations for expenses
 */

import { db } from "./schema";
import type { IrregularExpense, RecurringExpense } from "@/types/expense";

/**
 * Recurring Expense Repository
 */
export class RecurringExpenseRepository {
  /**
   * Get all recurring expenses
   */
  async getAll(): Promise<RecurringExpense[]> {
    try {
      return await db.recurringExpenses.toArray();
    } catch (error) {
      console.error("Error fetching recurring expenses:", error);
      throw new Error("Failed to fetch recurring expenses");
    }
  }

  /**
   * Get active recurring expenses only
   */
  async getActive(): Promise<RecurringExpense[]> {
    try {
      return await db.recurringExpenses.where("isActive").equals(1).toArray();
    } catch (error) {
      console.error("Error fetching active recurring expenses:", error);
      throw new Error("Failed to fetch active recurring expenses");
    }
  }

  /**
   * Get a single recurring expense by ID
   */
  async getById(id: string): Promise<RecurringExpense | undefined> {
    try {
      return await db.recurringExpenses.get(id);
    } catch (error) {
      console.error("Error fetching recurring expense by ID:", error);
      throw new Error("Failed to fetch recurring expense");
    }
  }

  /**
   * Get recurring expenses due in a date range
   */
  async getByDateRange(startDate: Date, endDate: Date): Promise<RecurringExpense[]> {
    try {
      return await db.recurringExpenses
        .where("nextDueDate")
        .between(startDate, endDate, true, true)
        .toArray();
    } catch (error) {
      console.error("Error fetching recurring expenses by date range:", error);
      throw new Error("Failed to fetch recurring expenses by date range");
    }
  }

  /**
   * Create a new recurring expense
   */
  async create(expense: Omit<RecurringExpense, "id" | "createdAt" | "updatedAt">): Promise<string> {
    try {
      const now = new Date();
      const newExpense: RecurringExpense = {
        ...expense,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      };

      await db.recurringExpenses.add(newExpense);
      return newExpense.id;
    } catch (error) {
      console.error("Error creating recurring expense:", error);
      throw new Error("Failed to create recurring expense");
    }
  }

  /**
   * Update an existing recurring expense
   */
  async update(id: string, updates: Partial<Omit<RecurringExpense, "id" | "createdAt">>): Promise<void> {
    try {
      const existing = await this.getById(id);
      if (!existing) {
        throw new Error("Recurring expense not found");
      }

      await db.recurringExpenses.update(id, {
        ...updates,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error updating recurring expense:", error);
      throw new Error("Failed to update recurring expense");
    }
  }

  /**
   * Delete a recurring expense
   */
  async delete(id: string): Promise<void> {
    try {
      await db.recurringExpenses.delete(id);
    } catch (error) {
      console.error("Error deleting recurring expense:", error);
      throw new Error("Failed to delete recurring expense");
    }
  }

  /**
   * Search recurring expenses by label
   */
  async search(query: string): Promise<RecurringExpense[]> {
    try {
      const allExpenses = await this.getAll();
      const lowerQuery = query.toLowerCase();
      return allExpenses.filter((expense) =>
        expense.label.toLowerCase().includes(lowerQuery)
      );
    } catch (error) {
      console.error("Error searching recurring expenses:", error);
      throw new Error("Failed to search recurring expenses");
    }
  }
}

/**
 * Irregular Expense Repository
 */
export class IrregularExpenseRepository {
  /**
   * Get all irregular expenses
   */
  async getAll(): Promise<IrregularExpense[]> {
    try {
      return await db.irregularExpenses.toArray();
    } catch (error) {
      console.error("Error fetching irregular expenses:", error);
      throw new Error("Failed to fetch irregular expenses");
    }
  }

  /**
   * Get unpaid irregular expenses only
   */
  async getUnpaid(): Promise<IrregularExpense[]> {
    try {
      return await db.irregularExpenses.where("isPaid").equals(0).toArray();
    } catch (error) {
      console.error("Error fetching unpaid irregular expenses:", error);
      throw new Error("Failed to fetch unpaid irregular expenses");
    }
  }

  /**
   * Get a single irregular expense by ID
   */
  async getById(id: string): Promise<IrregularExpense | undefined> {
    try {
      return await db.irregularExpenses.get(id);
    } catch (error) {
      console.error("Error fetching irregular expense by ID:", error);
      throw new Error("Failed to fetch irregular expense");
    }
  }

  /**
   * Get irregular expenses due in a date range
   */
  async getByDateRange(startDate: Date, endDate: Date): Promise<IrregularExpense[]> {
    try {
      return await db.irregularExpenses
        .where("dueDate")
        .between(startDate, endDate, true, true)
        .toArray();
    } catch (error) {
      console.error("Error fetching irregular expenses by date range:", error);
      throw new Error("Failed to fetch irregular expenses by date range");
    }
  }

  /**
   * Create a new irregular expense
   */
  async create(expense: Omit<IrregularExpense, "id" | "createdAt" | "updatedAt">): Promise<string> {
    try {
      const now = new Date();
      const newExpense: IrregularExpense = {
        ...expense,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      };

      await db.irregularExpenses.add(newExpense);
      return newExpense.id;
    } catch (error) {
      console.error("Error creating irregular expense:", error);
      throw new Error("Failed to create irregular expense");
    }
  }

  /**
   * Update an existing irregular expense
   */
  async update(id: string, updates: Partial<Omit<IrregularExpense, "id" | "createdAt">>): Promise<void> {
    try {
      const existing = await this.getById(id);
      if (!existing) {
        throw new Error("Irregular expense not found");
      }

      await db.irregularExpenses.update(id, {
        ...updates,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error updating irregular expense:", error);
      throw new Error("Failed to update irregular expense");
    }
  }

  /**
   * Delete an irregular expense
   */
  async delete(id: string): Promise<void> {
    try {
      await db.irregularExpenses.delete(id);
    } catch (error) {
      console.error("Error deleting irregular expense:", error);
      throw new Error("Failed to delete irregular expense");
    }
  }

  /**
   * Mark an irregular expense as paid
   */
  async markAsPaid(id: string): Promise<void> {
    try {
      await this.update(id, { isPaid: true });
    } catch (error) {
      console.error("Error marking irregular expense as paid:", error);
      throw new Error("Failed to mark irregular expense as paid");
    }
  }

  /**
   * Search irregular expenses by label
   */
  async search(query: string): Promise<IrregularExpense[]> {
    try {
      const allExpenses = await this.getAll();
      const lowerQuery = query.toLowerCase();
      return allExpenses.filter((expense) =>
        expense.label.toLowerCase().includes(lowerQuery)
      );
    } catch (error) {
      console.error("Error searching irregular expenses:", error);
      throw new Error("Failed to search irregular expenses");
    }
  }
}

// Export singleton instances
export const recurringExpenseRepo = new RecurringExpenseRepository();
export const irregularExpenseRepo = new IrregularExpenseRepository();
