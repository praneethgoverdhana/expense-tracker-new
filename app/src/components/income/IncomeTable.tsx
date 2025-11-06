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
import { MoreHorizontal, Edit, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { format } from "date-fns";
import type { Income } from "@/types/income";

interface IncomeTableProps {
  income: Income[];
  currency: string;
  onEdit: (income: Income) => void;
  onDelete: (id: string) => void;
}

export function IncomeTable({
  income,
  currency,
  onEdit,
  onDelete,
}: IncomeTableProps) {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const toggleExpand = (id: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedRows(newExpanded);
  };

  const getPaymentScheduleDisplay = (source: Income) => {
    const now = new Date();
    const sortedDates = [...source.salaryDates].sort((a, b) => a.getTime() - b.getTime());

    // Find next payment date
    const nextDateIndex = sortedDates.findIndex(date => date >= now);

    if (expandedRows.has(source.id)) {
      // Show all dates
      return (
        <div className="space-y-1">
          {sortedDates.map((date, index) => {
            const isPast = date < now;
            const isNext = index === nextDateIndex;

            return (
              <div key={index} className="flex items-center gap-2">
                <span className="text-sm">
                  {format(date, "MMM dd, yyyy")}
                </span>
                {isPast && (
                  <Badge variant="outline" className="border-gray-400 text-gray-600">
                    Paid
                  </Badge>
                )}
                {isNext && (
                  <Badge variant="outline" className="border-green-600 text-green-600">
                    Next
                  </Badge>
                )}
              </div>
            );
          })}
          <Button
            variant="ghost"
            size="sm"
            className="h-6 px-2 text-xs"
            onClick={() => toggleExpand(source.id)}
          >
            <ChevronUp className="h-3 w-3 mr-1" />
            Show less
          </Button>
        </div>
      );
    }

    // Show only next 3 dates
    const visibleDates = sortedDates.slice(Math.max(0, nextDateIndex - 1), nextDateIndex + 2);
    const hasMore = sortedDates.length > visibleDates.length;

    return (
      <div className="space-y-1">
        {visibleDates.map((date, index) => {
          const isPast = date < now;
          const isNext = date === sortedDates[nextDateIndex];

          return (
            <div key={index} className="flex items-center gap-2">
              <span className="text-sm">
                {format(date, "MMM dd, yyyy")}
              </span>
              {isPast && (
                <Badge variant="outline" className="border-gray-400 text-gray-600">
                  Paid
                </Badge>
              )}
              {isNext && (
                <Badge variant="outline" className="border-green-600 text-green-600">
                  Next
                </Badge>
              )}
            </div>
          );
        })}
        {hasMore && (
          <Button
            variant="ghost"
            size="sm"
            className="h-6 px-2 text-xs"
            onClick={() => toggleExpand(source.id)}
          >
            <ChevronDown className="h-3 w-3 mr-1" />
            View all ({sortedDates.length})
          </Button>
        )}
      </div>
    );
  };

  const formatFrequency = (frequency: string) => {
    const frequencyLabels: Record<string, string> = {
      "weekly": "Weekly",
      "bi-weekly": "Bi-Weekly",
      "semi-monthly": "Semi-Monthly",
      "monthly": "Monthly",
      "quarterly": "Quarterly",
      "variable": "Variable"
    };
    return frequencyLabels[frequency] || frequency;
  };

  // Calculate monthly total for each source
  const calculateMonthlyTotal = (source: Income) => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const datesInMonth = source.salaryDates.filter(date => {
      const d = new Date(date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    return datesInMonth.length * source.amount;
  };

  return (
    <div className="rounded-md border-2">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Source</TableHead>
            <TableHead className="text-right">Amount per Payment</TableHead>
            <TableHead>Frequency</TableHead>
            <TableHead>Payment Schedule (FR2)</TableHead>
            <TableHead className="text-right">Monthly Total</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {income.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                No income sources found. Add your first income source to get started.
              </TableCell>
            </TableRow>
          ) : (
            income.map((source) => {
              const monthlyTotal = calculateMonthlyTotal(source);

              return (
                <TableRow key={source.id}>
                  <TableCell className="font-medium">{source.source}</TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(source.amount)}
                  </TableCell>
                  <TableCell>{formatFrequency(source.frequency)}</TableCell>
                  <TableCell>{getPaymentScheduleDisplay(source)}</TableCell>
                  <TableCell className="text-right font-medium text-green-600">
                    {formatCurrency(monthlyTotal)}
                  </TableCell>
                  <TableCell>
                    {source.isActive ? (
                      <Badge variant="outline" className="border-green-600 text-green-600">
                        Active
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="border-gray-400 text-gray-600">
                        Inactive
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
                        <DropdownMenuItem onClick={() => onEdit(source)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => onDelete(source.id)}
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
