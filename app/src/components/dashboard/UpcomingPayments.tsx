import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, DollarSign, AlertCircle } from "lucide-react";
import { format } from "date-fns";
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

interface UpcomingPaymentsProps {
  payments: UpcomingPayment[];
  currency: string;
}

export function UpcomingPayments({ payments, currency }: UpcomingPaymentsProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const getStatusBadge = (status: string) => {
    const statusStyles = {
      optimal: "border-green-600 text-green-600 bg-green-50",
      early: "border-blue-600 text-blue-600 bg-blue-50",
      late: "border-yellow-600 text-yellow-600 bg-yellow-50",
      "at-risk": "border-red-600 text-red-600 bg-red-50",
    };

    const statusLabels = {
      optimal: "Optimal",
      early: "Early",
      late: "Late",
      "at-risk": "At Risk",
    };

    return (
      <Badge
        variant="outline"
        className={statusStyles[status as keyof typeof statusStyles] || ""}
      >
        {statusLabels[status as keyof typeof statusLabels] || status}
      </Badge>
    );
  };

  const getDaysUntilText = (daysUntil: number) => {
    if (daysUntil === 0) return "Today";
    if (daysUntil === 1) return "Tomorrow";
    if (daysUntil < 0) return `${Math.abs(daysUntil)} days overdue`;
    return `in ${daysUntil} days`;
  };

  return (
    <Card className="border-2">
      <CardHeader>
        <CardTitle>Upcoming Payments (Next 30 Days)</CardTitle>
      </CardHeader>
      <CardContent>
        {payments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Calendar className="h-12 w-12 text-muted-foreground mb-3" />
            <p className="text-sm text-muted-foreground">
              No upcoming payments in the next 30 days
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {payments.map((payment, index) => (
              <div
                key={index}
                className="flex items-start gap-4 p-4 border-2 rounded-lg hover:bg-accent/50 transition-colors"
              >
                <div className="flex-shrink-0 mt-1">
                  {payment.status === "at-risk" ? (
                    <AlertCircle className="h-5 w-5 text-red-600" />
                  ) : (
                    <DollarSign className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium">{payment.label}</h4>
                      <p className="text-sm text-muted-foreground">
                        {payment.category?.name || "Uncategorized"}
                      </p>
                    </div>
                    {getStatusBadge(payment.status)}
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>
                        {format(payment.dueDate, "MMM dd, yyyy")} (
                        {getDaysUntilText(payment.daysUntilDue)})
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">
                        {formatCurrency(payment.amount)}
                      </span>
                    </div>
                  </div>
                  {payment.linkedSalaryDate && (
                    <div className="text-xs text-muted-foreground">
                      Linked to salary: {format(payment.linkedSalaryDate, "MMM dd")}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
