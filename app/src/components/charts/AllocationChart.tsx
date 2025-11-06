"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface MonthlyProjection {
  month: Date;
  monthLabel: string;
  totalIncome: number;
  totalExpenses: number;
  netCashFlow: number;
  runningBalance: number;
  expenseCount: number;
  incomeCount: number;
  trend: string;
}

interface AllocationChartProps {
  data: MonthlyProjection[];
  currency: string;
  timeframe?: 6 | 12;
}

export function AllocationChart({
  data,
  currency,
  timeframe = 6,
}: AllocationChartProps) {
  // Limit data to selected timeframe
  const chartData = data.slice(0, timeframe).map((item) => ({
    month: item.monthLabel,
    income: item.totalIncome,
    expenses: item.totalExpenses,
    netCashFlow: item.netCashFlow,
  }));

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <Card className="border-2">
      <CardHeader>
        <CardTitle>Income vs. Required Allocation</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 12 }}
            />
            <YAxis tick={{ fontSize: 12 }} tickFormatter={formatCurrency} />
            <Tooltip
              formatter={(value: number) => formatCurrency(value)}
              contentStyle={{
                backgroundColor: "white",
                border: "2px solid black",
                borderRadius: "0.375rem",
              }}
            />
            <Legend />
            <Bar
              dataKey="income"
              fill="hsl(var(--chart-1))"
              name="Income"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="expenses"
              fill="hsl(var(--chart-2))"
              name="Expenses"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
