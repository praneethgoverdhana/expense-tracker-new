"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Edit, Trash2, ArrowUpDown } from "lucide-react";
import { format } from "date-fns";
import type { RecurringExpense, IrregularExpense } from "@/types/expense";
import { calculateProration } from "@/lib/calculations/proration";
import { isRecurringExpense } from "@/types/expense";

interface ExpenseTableProps {
  expenses: (RecurringExpense | IrregularExpense)[];
  currency: string;
  onEdit: (expense: RecurringExpense | IrregularExpense) => void;
  onDelete: (id: string) => void;
}

type SortField = "name" | "amount" | "dueDate" | "monthly";
type SortDirection = "asc" | "desc";

export function ExpenseTable({
  expenses,
  currency,
  onEdit,
  onDelete,
}: ExpenseTableProps) {
  const [sortField, setSortField] = useState<SortField>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const getExpenseAmount = (expense: RecurringExpense | IrregularExpense) => {
    if (isRecurringExpense(expense)) {
      return expense.amount;
    }
    return expense.amountFixed || expense.amountEstimated ||
      (expense.amountMin && expense.amountMax ? (expense.amountMin + expense.amountMax) / 2 : 0);
  };

  const getMonthlyAmount = (expense: RecurringExpense | IrregularExpense) => {
    if (isRecurringExpense(expense)) {
      const proration = calculateProration(
        expense.amount,
        expense.frequency,
        expense.customFrequencyMonths
      );
      return proration.monthlyAmount;
    }
    return getExpenseAmount(expense);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const sortedExpenses = [...expenses].sort((a, b) => {
    let aValue: string | number | Date;
    let bValue: string | number | Date;

    switch (sortField) {
      case "name":
        aValue = a.label.toLowerCase();
        bValue = b.label.toLowerCase();
        break;
      case "amount":
        aValue = getExpenseAmount(a);
        bValue = getExpenseAmount(b);
        break;
      case "monthly":
        aValue = getMonthlyAmount(a);
        bValue = getMonthlyAmount(b);
        break;
      case "dueDate":
        if (isRecurringExpense(a) && isRecurringExpense(b)) {
          aValue = a.nextDueDate.getTime();
          bValue = b.nextDueDate.getTime();
        } else if (!isRecurringExpense(a) && !isRecurringExpense(b)) {
          aValue = a.dueDate.getTime();
          bValue = b.dueDate.getTime();
        } else {
          // Mixed types - recurring first
          return isRecurringExpense(a) ? -1 : 1;
        }
        break;
      default:
        aValue = a.label;
        bValue = b.label;
    }

    if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
    if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
    return 0;
  });

  return (
    <div className="rounded-md border-2">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              <Button
                variant="ghost"
                onClick={() => handleSort("name")}
                className="h-8 px-2 lg:px-3"
              >
                Expense Name
                <ArrowUpDown className="ml-2 h-4 w-4" />
              </Button>
            </TableHead>
            <TableHead>Type</TableHead>
            <TableHead className="text-right">
              <Button
                variant="ghost"
                onClick={() => handleSort("amount")}
                className="h-8 px-2 lg:px-3"
              >
                Amount
                <ArrowUpDown className="ml-2 h-4 w-4" />
              </Button>
            </TableHead>
            <TableHead>Frequency</TableHead>
            <TableHead className="text-right">
              <Button
                variant="ghost"
                onClick={() => handleSort("monthly")}
                className="h-8 px-2 lg:px-3"
              >
                Monthly
                <ArrowUpDown className="ml-2 h-4 w-4" />
              </Button>
            </TableHead>
            <TableHead>
              <Button
                variant="ghost"
                onClick={() => handleSort("dueDate")}
                className="h-8 px-2 lg:px-3"
              >
                Next Due
                <ArrowUpDown className="ml-2 h-4 w-4" />
              </Button>
            </TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedExpenses.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                No expenses found. Add your first expense to get started.
              </TableCell>
            </TableRow>
          ) : (
            sortedExpenses.map((expense) => {
              const isRecurring = isRecurringExpense(expense);
              const monthlyAmount = getMonthlyAmount(expense);

              return (
                <TableRow key={expense.id}>
                  <TableCell className="font-medium">{expense.label}</TableCell>
                  <TableCell>
                    <Badge variant={isRecurring ? "default" : "secondary"}>
                      {isRecurring ? "Recurring" : "Irregular"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(getExpenseAmount(expense))}
                  </TableCell>
                  <TableCell>
                    {isRecurring
                      ? expense.frequency === "custom"
                        ? `Every ${expense.customFrequencyMonths} months`
                        : expense.frequency.charAt(0).toUpperCase() +
                          expense.frequency.slice(1)
                      : "One-time"}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {formatCurrency(monthlyAmount)}
                  </TableCell>
                  <TableCell>
                    {isRecurring
                      ? format(expense.nextDueDate, "MMM dd, yyyy")
                      : format(expense.dueDate, "MMM dd, yyyy")}
                  </TableCell>
                  <TableCell>
                    {isRecurring ? (
                      expense.isActive ? (
                        <Badge variant="outline" className="border-green-600 text-green-600">
                          Active
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="border-gray-400 text-gray-600">
                          Inactive
                        </Badge>
                      )
                    ) : expense.isPaid ? (
                      <Badge variant="outline" className="border-blue-600 text-blue-600">
                        Paid
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="border-yellow-600 text-yellow-600">
                        Unpaid
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onEdit(expense)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => onDelete(expense.id)}
                          className="text-red-600"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
