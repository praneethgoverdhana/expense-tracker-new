"use client";

import { useMemo } from "react";
import {
  Line,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  ReferenceLine,
  Area,
  ComposedChart,
} from "recharts";
import { format, eachDayOfInterval, startOfMonth, endOfMonth, addMonths } from "date-fns";
import type { ExpenseAllocation } from "@/types/allocation";
import type { IncomePayment } from "@/types/income";

interface CashFlowChartProps {
  expenses: ExpenseAllocation[];
  salaryPayments: IncomePayment[];
  currency: string;
  startingBalance?: number;
  months?: number;
}

interface ChartDataPoint {
  date: string;
  dateObj: Date;
  balance: number;
  income: number;
  expenses: number;
}

export function CashFlowChart({
  expenses,
  salaryPayments,
  currency,
  startingBalance = 0,
  months = 1,
}: CashFlowChartProps) {
  const chartData = useMemo(() => {
    const now = new Date();
    const start = startOfMonth(now);
    const end = endOfMonth(addMonths(now, months - 1));

    // Get all days in the range
    const days = eachDayOfInterval({ start, end });

    let runningBalance = startingBalance;
    const data: ChartDataPoint[] = [];

    days.forEach(day => {
      // Check for income on this day
      const dayIncome = salaryPayments
        .filter(payment => {
          const paymentDate = new Date(payment.date);
          return (
            paymentDate.getFullYear() === day.getFullYear() &&
            paymentDate.getMonth() === day.getMonth() &&
            paymentDate.getDate() === day.getDate()
          );
        })
        .reduce((sum, payment) => sum + payment.amount, 0);

      // Check for expenses on this day
      const dayExpenses = expenses
        .filter(expense => {
          const dueDate = new Date(expense.dueDate);
          return (
            dueDate.getFullYear() === day.getFullYear() &&
            dueDate.getMonth() === day.getMonth() &&
            dueDate.getDate() === day.getDate()
          );
        })
        .reduce((sum, expense) => sum + expense.amount, 0);

      // Update running balance
      runningBalance += dayIncome - dayExpenses;

      data.push({
        date: format(day, "MMM d"),
        dateObj: day,
        balance: runningBalance,
        income: dayIncome,
        expenses: dayExpenses,
      });
    });

    return data;
  }, [expenses, salaryPayments, startingBalance, months]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload as ChartDataPoint;
      return (
        <div className="bg-white border-2 border-black rounded-lg p-3 shadow-lg">
          <p className="text-sm font-medium mb-2">{format(data.dateObj, "PPP")}</p>
          <div className="space-y-1 text-xs">
            <p className="flex items-center justify-between gap-4">
              <span className="text-muted-foreground">Balance:</span>
              <span className={`font-bold ${data.balance >= 0 ? "text-green-600" : "text-red-600"}`}>
                {formatCurrency(data.balance)}
              </span>
            </p>
            {data.income > 0 && (
              <p className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Income:</span>
                <span className="text-green-600 font-medium">+{formatCurrency(data.income)}</span>
              </p>
            )}
            {data.expenses > 0 && (
              <p className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Expenses:</span>
                <span className="text-red-600 font-medium">-{formatCurrency(data.expenses)}</span>
              </p>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  // Find min and max balance for chart domain
  const minBalance = Math.min(...chartData.map(d => d.balance), 0);
  const maxBalance = Math.max(...chartData.map(d => d.balance), 1000);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Cash Flow Projection</h3>
          <p className="text-sm text-muted-foreground">
            Running balance over the next {months} month{months > 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full" />
            <span>Income</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded-full" />
            <span>Expenses</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full" />
            <span>Balance</span>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={350}>
        <ComposedChart
          data={chartData}
          margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="date"
            tick={{ fill: "#6b7280", fontSize: 11 }}
            tickLine={{ stroke: "#e5e7eb" }}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fill: "#6b7280", fontSize: 11 }}
            tickLine={{ stroke: "#e5e7eb" }}
            tickFormatter={formatCurrency}
            domain={[Math.floor(minBalance / 1000) * 1000, Math.ceil(maxBalance / 1000) * 1000]}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={0} stroke="#ef4444" strokeWidth={2} strokeDasharray="3 3" />

          {/* Income bars (green) */}
          {chartData.map((point, index) => {
            if (point.income > 0) {
              return (
                <ReferenceLine
                  key={`income-${index}`}
                  x={point.date}
                  stroke="#10b981"
                  strokeWidth={4}
                  strokeOpacity={0.6}
                />
              );
            }
            return null;
          })}

          {/* Expense bars (red) */}
          {chartData.map((point, index) => {
            if (point.expenses > 0) {
              return (
                <ReferenceLine
                  key={`expense-${index}`}
                  x={point.date}
                  stroke="#ef4444"
                  strokeWidth={4}
                  strokeOpacity={0.6}
                />
              );
            }
            return null;
          })}

          {/* Balance line */}
          <Area
            type="monotone"
            dataKey="balance"
            stroke="#3b82f6"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorBalance)"
          />
          <Line
            type="monotone"
            dataKey="balance"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={{ r: 3, fill: "#3b82f6" }}
            activeDot={{ r: 5 }}
          />
        </ComposedChart>
      </ResponsiveContainer>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="p-3 bg-gray-50 rounded-lg border">
          <p className="text-xs text-muted-foreground mb-1">Starting Balance</p>
          <p className="text-lg font-bold">{formatCurrency(startingBalance)}</p>
        </div>
        <div className="p-3 bg-gray-50 rounded-lg border">
          <p className="text-xs text-muted-foreground mb-1">Ending Balance</p>
          <p className={`text-lg font-bold ${chartData[chartData.length - 1]!.balance >= 0 ? "text-green-600" : "text-red-600"}`}>
            {formatCurrency(chartData[chartData.length - 1]!.balance)}
          </p>
        </div>
        <div className="p-3 bg-gray-50 rounded-lg border">
          <p className="text-xs text-muted-foreground mb-1">Net Change</p>
          <p className={`text-lg font-bold ${(chartData[chartData.length - 1]!.balance - startingBalance) >= 0 ? "text-green-600" : "text-red-600"}`}>
            {formatCurrency(chartData[chartData.length - 1]!.balance - startingBalance)}
          </p>
        </div>
      </div>
    </div>
  );
}
