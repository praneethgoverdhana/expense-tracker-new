"use client";

import { useState, useMemo } from "react";
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, addWeeks, startOfMonth, endOfMonth } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { DollarSign, Calendar, Clock, TrendingUp, Info } from "lucide-react";
import type { ExpenseAllocation } from "@/types/allocation";
import type { IncomePayment } from "@/types/income";
import { useSettings } from "@/context/SettingsContext";

interface TimelineProps {
  expenses: ExpenseAllocation[];
  salaryPayments: IncomePayment[];
  viewMode: "week" | "month";
  startDate?: Date;
}

interface TimelineEvent {
  type: "salary" | "expense";
  date: Date;
  data: IncomePayment | ExpenseAllocation;
}

export function Timeline({ expenses, salaryPayments, viewMode, startDate = new Date() }: TimelineProps) {
  const { settings } = useSettings();
  const [selectedWeek] = useState(0);

  // Group events by week or month
  const groupedEvents = useMemo(() => {
    const start = viewMode === "week"
      ? startOfWeek(addWeeks(startDate, selectedWeek), { weekStartsOn: 1 })
      : startOfMonth(startDate);

    const end = viewMode === "week"
      ? endOfWeek(addWeeks(startDate, selectedWeek), { weekStartsOn: 1 })
      : endOfMonth(startDate);

    const days = eachDayOfInterval({ start, end });

    // Create timeline events
    const events: TimelineEvent[] = [
      ...salaryPayments.map(payment => ({
        type: "salary" as const,
        date: payment.date,
        data: payment,
      })),
      ...expenses.map(expense => ({
        type: "expense" as const,
        date: expense.dueDate,
        data: expense,
      })),
    ];

    // Group by day
    const grouped = days.map(day => {
      const dayEvents = events.filter(event => isSameDay(event.date, day));
      return {
        date: day,
        events: dayEvents,
        salaryTotal: dayEvents
          .filter(e => e.type === "salary")
          .reduce((sum, e) => sum + (e.data as IncomePayment).amount, 0),
        expenseTotal: dayEvents
          .filter(e => e.type === "expense")
          .reduce((sum, e) => sum + (e.data as ExpenseAllocation).amount, 0),
      };
    });

    return grouped;
  }, [expenses, salaryPayments, viewMode, startDate, selectedWeek]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: settings.general.currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { className: string; label: string }> = {
      optimal: { className: "border-green-600 text-green-600 bg-green-50", label: "Optimal" },
      early: { className: "border-blue-600 text-blue-600 bg-blue-50", label: "Early" },
      late: { className: "border-yellow-600 text-yellow-600 bg-yellow-50", label: "Late" },
      "at-risk": { className: "border-red-600 text-red-600 bg-red-50", label: "At-Risk" },
    };

    const variant = variants[status] ?? variants["optimal"]!;

    return (
      <Badge variant="outline" className={variant.className}>
        {variant.label}
      </Badge>
    );
  };

  const renderSalaryEvent = (payment: IncomePayment) => {
    return (
      <Card className="border-2 border-green-600 bg-green-50">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-green-600" />
            <span className="font-semibold">Income: {payment.source}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          <p className="text-lg font-bold text-green-600">
            {formatCurrency(payment.amount)}
          </p>
          <p className="text-xs text-muted-foreground">
            {format(payment.date, "PPP")}
          </p>
        </CardContent>
      </Card>
    );
  };

  const renderExpenseEvent = (expense: ExpenseAllocation) => {
    return (
      <Card className="border-2">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <CardTitle className="text-sm font-semibold">
              {expense.expenseLabel}
            </CardTitle>
            {getStatusBadge(expense.status)}
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-lg font-bold">
            {formatCurrency(expense.amount)}
          </p>

          {/* Salary Linkage (FR4) */}
          <div className="space-y-1 text-xs">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <DollarSign className="h-3 w-3" />
                    <span className="font-medium">Linked to:</span>
                    <span>
                      {format(expense.recommendedSalaryDate, "MMM dd")} ({formatCurrency(expense.salaryAmount)})
                    </span>
                    <Info className="h-3 w-3" />
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>This expense will be funded by salary received on {format(expense.recommendedSalaryDate, "PPP")}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    <span className="font-medium">Days until due:</span>
                    <span className={expense.daysUntilDue < 7 ? "text-red-600 font-semibold" : ""}>
                      {expense.daysUntilDue} days
                    </span>
                    <Info className="h-3 w-3" />
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Time remaining until payment is due on {format(expense.dueDate, "PPP")}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span className="font-medium">Idle days:</span>
                    <span className={expense.idleDays > 14 ? "text-yellow-600 font-semibold" : "text-green-600"}>
                      {expense.idleDays} days
                    </span>
                    <Info className="h-3 w-3" />
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Days between receiving salary and making payment (lower is better for cash flow)</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>

          {expense.recommendation && (
            <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-xs">
              <p className="text-blue-800">{expense.recommendation}</p>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-4">
      {/* Timeline Grid */}
      <div className="space-y-4">
        {groupedEvents.map((day, index) => {
          const hasEvents = day.events.length > 0;

          if (!hasEvents) return null;

          return (
            <div key={index} className="border-l-4 border-gray-300 pl-4">
              {/* Date Header */}
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-lg">
                    {format(day.date, "EEEE, MMMM d, yyyy")}
                  </h3>
                  {(day.salaryTotal > 0 || day.expenseTotal > 0) && (
                    <p className="text-sm text-muted-foreground">
                      {day.salaryTotal > 0 && (
                        <span className="text-green-600 font-medium">
                          +{formatCurrency(day.salaryTotal)} income
                        </span>
                      )}
                      {day.salaryTotal > 0 && day.expenseTotal > 0 && " • "}
                      {day.expenseTotal > 0 && (
                        <span className="text-black font-medium">
                          -{formatCurrency(day.expenseTotal)} expenses
                        </span>
                      )}
                    </p>
                  )}
                </div>
                {day.salaryTotal > 0 && day.expenseTotal > 0 && (
                  <Badge variant="outline" className="border-green-600 text-green-600">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    Net: {formatCurrency(day.salaryTotal - day.expenseTotal)}
                  </Badge>
                )}
              </div>

              {/* Events */}
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {day.events.map((event, eventIndex) => (
                  <div key={eventIndex}>
                    {event.type === "salary"
                      ? renderSalaryEvent(event.data as IncomePayment)
                      : renderExpenseEvent(event.data as ExpenseAllocation)}
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {groupedEvents.every(day => day.events.length === 0) && (
          <div className="text-center py-12 text-muted-foreground">
            <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No events scheduled for this period</p>
            <p className="text-sm mt-1">Add income sources and expenses to see your payment timeline</p>
          </div>
        )}
      </div>
    </div>
  );
}
