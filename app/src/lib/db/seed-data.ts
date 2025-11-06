/**
 * Development seed data for testing
 * Run this to populate the database with sample data
 */

import type { RecurringExpense, IrregularExpense } from "@/types/expense";
import type { Income } from "@/types/income";
import { recurringExpenseRepo, irregularExpenseRepo } from "./expense-repository";
import { incomeRepo as incomeRepository } from "./income-repository";

/**
 * Sample recurring expenses
 */
const sampleRecurringExpenses: Omit<RecurringExpense, "id" | "createdAt" | "updatedAt">[] = [
  {
    label: "Rent",
    amount: 1500,
    frequency: "monthly",
    nextDueDate: new Date(2025, 10, 1), // Nov 1, 2025
    category: { id: "housing", name: "Housing", icon: "🏠", color: "#3b82f6" },
    tags: [],
    notes: "Monthly rent payment",
    isActive: true,
  },
  {
    label: "Car Insurance",
    amount: 1200,
    frequency: "annual",
    nextDueDate: new Date(2025, 11, 15), // Dec 15, 2025
    category: { id: "insurance", name: "Insurance", icon: "🛡️", color: "#06b6d4" },
    tags: [],
    notes: "Annual car insurance premium",
    isActive: true,
  },
  {
    label: "Water & Sewer",
    amount: 360,
    frequency: "quarterly",
    nextDueDate: new Date(2025, 10, 15), // Nov 15, 2025
    category: { id: "utilities", name: "Utilities", icon: "⚡", color: "#10b981" },
    tags: [],
    notes: "Quarterly water bill",
    isActive: true,
  },
  {
    label: "Electric Bill",
    amount: 125,
    frequency: "monthly",
    nextDueDate: new Date(2025, 10, 15), // Nov 15, 2025
    category: { id: "utilities", name: "Utilities", icon: "⚡", color: "#10b981" },
    tags: [],
    notes: "Monthly electricity",
    isActive: true,
  },
  {
    label: "Internet Service",
    amount: 80,
    frequency: "monthly",
    nextDueDate: new Date(2025, 10, 20), // Nov 20, 2025
    category: { id: "utilities", name: "Utilities", icon: "⚡", color: "#10b981" },
    tags: [],
    notes: "Fiber internet 500 Mbps",
    isActive: true,
  },
  {
    label: "Car Payment",
    amount: 450,
    frequency: "monthly",
    nextDueDate: new Date(2025, 10, 5), // Nov 5, 2025
    category: { id: "transportation", name: "Transportation", icon: "🚗", color: "#f59e0b" },
    tags: [],
    notes: "Auto loan payment",
    isActive: true,
  },
  {
    label: "Gym Membership",
    amount: 50,
    frequency: "monthly",
    nextDueDate: new Date(2025, 10, 10), // Nov 10, 2025
    category: { id: "other", name: "Other", icon: "📌", color: "#6b7280" },
    tags: [],
    notes: "24/7 gym access",
    isActive: true,
  },
  {
    label: "Netflix Subscription",
    amount: 15.99,
    frequency: "monthly",
    nextDueDate: new Date(2025, 10, 3), // Nov 3, 2025
    category: { id: "entertainment", name: "Entertainment", icon: "🎬", color: "#14b8a6" },
    tags: [],
    notes: "Standard plan",
    isActive: true,
  },
];

/**
 * Sample irregular expenses
 */
const sampleIrregularExpenses: Omit<IrregularExpense, "id" | "createdAt" | "updatedAt">[] = [
  {
    label: "Car Maintenance",
    amountType: "range",
    amountMin: 200,
    amountMax: 500,
    amountEstimated: 350,
    dueDate: new Date(2025, 10, 30), // Nov 30, 2025
    category: { id: "transportation", name: "Transportation", icon: "🚗", color: "#f59e0b" },
    tags: [],
    notes: "Oil change and tire rotation",
    isPaid: false,
  },
  {
    label: "Holiday Shopping",
    amountType: "fixed",
    amountFixed: 800,
    dueDate: new Date(2025, 11, 15), // Dec 15, 2025
    category: { id: "shopping", name: "Shopping", icon: "🛍️", color: "#f97316" },
    tags: [],
    notes: "Christmas gifts",
    isPaid: false,
  },
  {
    label: "Dentist Appointment",
    amountType: "range",
    amountMin: 100,
    amountMax: 300,
    amountEstimated: 200,
    dueDate: new Date(2025, 10, 25), // Nov 25, 2025
    category: { id: "healthcare", name: "Healthcare", icon: "🏥", color: "#8b5cf6" },
    tags: [],
    notes: "Routine cleaning and checkup",
    isPaid: false,
  },
];

/**
 * Sample income sources
 */
const sampleIncome: Omit<Income, "id" | "createdAt" | "updatedAt">[] = [
  {
    source: "Primary Job - Software Engineer",
    amount: 4500,
    frequency: "bi-weekly",
    salaryDates: [
      new Date(2025, 10, 1),  // Nov 1
      new Date(2025, 10, 15), // Nov 15
      new Date(2025, 10, 29), // Nov 29
    ],
    tags: [],
    notes: "Full-time employment",
    isActive: true,
  },
  {
    source: "Freelance Work",
    amount: 1000,
    frequency: "variable",
    salaryDates: [
      new Date(2025, 10, 20), // Nov 20
    ],
    tags: [],
    notes: "Web development projects",
    isActive: true,
  },
  {
    source: "Investment Dividends",
    amount: 200,
    frequency: "quarterly",
    salaryDates: [
      new Date(2025, 11, 1), // Dec 1
    ],
    tags: [],
    notes: "Stock portfolio dividends",
    isActive: true,
  },
];

/**
 * Seed the database with sample data
 */
export async function seedDatabase(): Promise<void> {
  try {
    console.log("🌱 Starting database seeding...");

    // Create recurring expenses
    console.log("Adding recurring expenses...");
    for (const expense of sampleRecurringExpenses) {
      await recurringExpenseRepo.create(expense);
    }
    console.log(`✅ Added ${sampleRecurringExpenses.length} recurring expenses`);

    // Create irregular expenses
    console.log("Adding irregular expenses...");
    for (const expense of sampleIrregularExpenses) {
      await irregularExpenseRepo.create(expense);
    }
    console.log(`✅ Added ${sampleIrregularExpenses.length} irregular expenses`);

    // Create income sources
    console.log("Adding income sources...");
    for (const income of sampleIncome) {
      await incomeRepository.create(income);
    }
    console.log(`✅ Added ${sampleIncome.length} income sources`);

    console.log("🎉 Database seeding completed successfully!");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}

/**
 * Check if database has any data
 */
export async function isDatabaseEmpty(): Promise<boolean> {
  try {
    const [recurringCount, irregularCount, incomeCount] = await Promise.all([
      recurringExpenseRepo.getAll(),
      irregularExpenseRepo.getAll(),
      incomeRepository.getAll(),
    ]);

    return recurringCount.length === 0 && irregularCount.length === 0 && incomeCount.length === 0;
  } catch (error) {
    console.error("Error checking if database is empty:", error);
    return true;
  }
}

/**
 * Seed database only if it's empty (safe seeding)
 */
export async function seedDatabaseIfEmpty(): Promise<void> {
  try {
    const isEmpty = await isDatabaseEmpty();

    if (isEmpty) {
      console.log("📊 Database is empty, seeding with sample data...");
      await seedDatabase();
    } else {
      console.log("ℹ️ Database already has data, skipping seeding");
    }
  } catch (error) {
    console.error("❌ Error in safe seeding:", error);
    throw error;
  }
}
