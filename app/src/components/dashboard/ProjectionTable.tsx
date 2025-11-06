import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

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

interface ProjectionTableProps {
  data: MonthlyProjection[];
  currency: string;
  timeframe?: 6 | 12;
}

export function ProjectionTable({
  data,
  currency,
  timeframe = 6,
}: ProjectionTableProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const tableData = data.slice(0, timeframe);

  const getTrendIcon = (trend: string) => {
    if (trend === "positive") return <TrendingUp className="h-4 w-4 text-green-600" />;
    if (trend === "negative") return <TrendingDown className="h-4 w-4 text-red-600" />;
    return <Minus className="h-4 w-4 text-gray-400" />;
  };

  const getTrendBadge = (netCashFlow: number) => {
    if (netCashFlow > 0)
      return (
        <Badge variant="outline" className="border-green-600 text-green-600">
          Surplus
        </Badge>
      );
    if (netCashFlow < 0)
      return (
        <Badge variant="outline" className="border-red-600 text-red-600">
          Deficit
        </Badge>
      );
    return (
      <Badge variant="outline" className="border-gray-400 text-gray-600">
        Neutral
      </Badge>
    );
  };

  return (
    <Card className="border-2">
      <CardHeader>
        <CardTitle>{timeframe}-Month Projection</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border-2">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Month</TableHead>
                <TableHead className="text-right">Income</TableHead>
                <TableHead className="text-right">Expenses</TableHead>
                <TableHead className="text-right">Net Cash Flow</TableHead>
                <TableHead className="text-right">Status</TableHead>
                <TableHead className="text-right">Trend</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tableData.map((month, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{month.monthLabel}</TableCell>
                  <TableCell className="text-right text-green-600 font-medium">
                    {formatCurrency(month.totalIncome)}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(month.totalExpenses)}
                  </TableCell>
                  <TableCell
                    className={`text-right font-medium ${
                      month.netCashFlow >= 0
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {formatCurrency(month.netCashFlow)}
                  </TableCell>
                  <TableCell className="text-right">
                    {getTrendBadge(month.netCashFlow)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end">
                      {getTrendIcon(month.trend)}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
