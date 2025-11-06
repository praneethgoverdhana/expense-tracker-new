"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from "date-fns";
import type { Category } from "@/types/common";

interface UpcomingPayment {
  expenseId: string;
  label: string;
  amount: number;
  dueDate: Date;
  category?: Category;
  recommendedPaymentDate?: Date;
  linkedSalaryDate?: Date;
  status: "optimal" | "early" | "late" | "at-risk";
  daysUntilDue: number;
}

interface CalendarViewProps {
  payments: UpcomingPayment[];
  currency: string;
}

export function CalendarView({ payments, currency }: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const getPaymentsForDay = (day: Date) => {
    return payments.filter((payment) => isSameDay(payment.dueDate, day));
  };

  const getStatusColor = (status: string) => {
    const colors = {
      optimal: "bg-green-100 border-green-600 text-green-700",
      early: "bg-blue-100 border-blue-600 text-blue-700",
      late: "bg-yellow-100 border-yellow-600 text-yellow-700",
      "at-risk": "bg-red-100 border-red-600 text-red-700",
    };
    return colors[status as keyof typeof colors] || "bg-gray-100 border-gray-600";
  };

  const previousMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  // Get first day of month to determine offset
  const firstDayOfWeek = monthStart.getDay();

  return (
    <Card className="border-2">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Payment Calendar</CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={previousMonth}
              className="h-8 w-8"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium min-w-[120px] text-center">
              {format(currentMonth, "MMMM yyyy")}
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={nextMonth}
              className="h-8 w-8"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Day headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div
              key={day}
              className="text-center text-xs font-medium text-muted-foreground p-2"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {/* Empty cells for days before month starts */}
          {Array.from({ length: firstDayOfWeek }).map((_, index) => (
            <div key={`empty-${index}`} className="h-24 border-2 rounded-lg bg-muted/20" />
          ))}

          {/* Days of the month */}
          {daysInMonth.map((day) => {
            const dayPayments = getPaymentsForDay(day);
            const totalAmount = dayPayments.reduce(
              (sum, payment) => sum + payment.amount,
              0
            );

            return (
              <div
                key={day.toISOString()}
                className={`h-24 border-2 rounded-lg p-1 overflow-hidden ${
                  isSameMonth(day, currentMonth)
                    ? "bg-white"
                    : "bg-muted/20"
                }`}
              >
                <div className="text-sm font-medium mb-1">
                  {format(day, "d")}
                </div>
                {dayPayments.length > 0 && (
                  <div className="space-y-1">
                    {dayPayments.slice(0, 2).map((payment, index) => (
                      <Badge
                        key={index}
                        variant="outline"
                        className={`text-xs w-full justify-start ${getStatusColor(
                          payment.status
                        )}`}
                      >
                        <span className="truncate">{payment.label}</span>
                      </Badge>
                    ))}
                    {dayPayments.length > 2 && (
                      <div className="text-xs text-muted-foreground text-center">
                        +{dayPayments.length - 2} more
                      </div>
                    )}
                    {totalAmount > 0 && (
                      <div className="text-xs font-medium text-center">
                        {formatCurrency(totalAmount)}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-4 flex flex-wrap gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded bg-green-100 border border-green-600" />
            <span>Optimal</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded bg-blue-100 border border-blue-600" />
            <span>Early</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded bg-yellow-100 border border-yellow-600" />
            <span>Late</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded bg-red-100 border border-red-600" />
            <span>At Risk</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
