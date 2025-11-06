"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle, Info, Lightbulb, Zap } from "lucide-react";
import type { ExpenseAllocation } from "@/types/allocation";

interface SmartSuggestionsProps {
  expenses: ExpenseAllocation[];
  onApplyAll?: () => void;
}

interface Suggestion {
  type: "info" | "warning" | "success" | "tip";
  title: string;
  message: string;
  expenseId?: string;
}

export function SmartSuggestions({ expenses, onApplyAll }: SmartSuggestionsProps) {
  // Generate smart suggestions based on expense allocations
  const suggestions: Suggestion[] = [];

  // Check for at-risk expenses
  const atRiskExpenses = expenses.filter(e => e.status === "at-risk");
  if (atRiskExpenses.length > 0) {
    suggestions.push({
      type: "warning",
      title: `${atRiskExpenses.length} payment${atRiskExpenses.length > 1 ? "s" : ""} at risk`,
      message: `You have ${atRiskExpenses.length} expense${atRiskExpenses.length > 1 ? "s" : ""} that may not be funded in time. Consider adjusting your payment schedule or increasing income.`,
    });
  }

  // Check for high idle days
  const highIdleDaysExpenses = expenses.filter(e => e.idleDays > 14);
  if (highIdleDaysExpenses.length > 0) {
    suggestions.push({
      type: "tip",
      title: "Optimize cash flow timing",
      message: `${highIdleDaysExpenses.length} payment${highIdleDaysExpenses.length > 1 ? "s" : ""} have idle time over 14 days. Consider scheduling payments closer to salary dates to improve cash flow.`,
    });
  }

  // Check for late payments
  const lateExpenses = expenses.filter(e => e.status === "late");
  if (lateExpenses.length > 0) {
    suggestions.push({
      type: "warning",
      title: "Late payments detected",
      message: `${lateExpenses.length} payment${lateExpenses.length > 1 ? "s are" : " is"} scheduled after ${lateExpenses.length > 1 ? "their" : "its"} due date. Consider rescheduling to avoid late fees.`,
    });
  }

  // Check for optimal payments
  const optimalExpenses = expenses.filter(e => e.status === "optimal");
  if (optimalExpenses.length > 0 && expenses.length > 0) {
    const percentage = Math.round((optimalExpenses.length / expenses.length) * 100);
    if (percentage >= 80) {
      suggestions.push({
        type: "success",
        title: "Great payment timing!",
        message: `${percentage}% of your payments are optimally scheduled. Your cash flow management is excellent.`,
      });
    }
  }

  // Check for upcoming due dates
  const upcomingSoon = expenses.filter(e => e.daysUntilDue > 0 && e.daysUntilDue <= 7);
  if (upcomingSoon.length > 0) {
    suggestions.push({
      type: "info",
      title: "Upcoming payments",
      message: `${upcomingSoon.length} payment${upcomingSoon.length > 1 ? "s" : ""} due within the next 7 days. Make sure you have sufficient funds available.`,
    });
  }

  // Check for salary sufficiency
  const insufficientSalary = expenses.filter(e => e.salaryAmount < e.amount);
  if (insufficientSalary.length > 0) {
    suggestions.push({
      type: "warning",
      title: "Insufficient salary coverage",
      message: `${insufficientSalary.length} payment${insufficientSalary.length > 1 ? "s" : ""} exceed${insufficientSalary.length === 1 ? "s" : ""} the linked salary amount. You may need to split payments across multiple income sources.`,
    });
  }

  // Provide general tips if everything looks good
  if (suggestions.length === 0 || (suggestions.length === 1 && suggestions[0]!.type === "success")) {
    suggestions.push({
      type: "tip",
      title: "Maintain your schedule",
      message: "Your payment schedule is well-optimized. Continue monitoring your cash flow and adjust as needed for new expenses.",
    });
  }

  const getIcon = (type: Suggestion["type"]) => {
    switch (type) {
      case "warning":
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      case "success":
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case "info":
        return <Info className="h-5 w-5 text-blue-600" />;
      case "tip":
        return <Lightbulb className="h-5 w-5 text-purple-600" />;
    }
  };

  const getBadgeColor = (type: Suggestion["type"]) => {
    switch (type) {
      case "warning":
        return "border-yellow-600 text-yellow-600 bg-yellow-50";
      case "success":
        return "border-green-600 text-green-600 bg-green-50";
      case "info":
        return "border-blue-600 text-blue-600 bg-blue-50";
      case "tip":
        return "border-purple-600 text-purple-600 bg-purple-50";
    }
  };

  return (
    <Card className="border-2">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-purple-600" />
              Smart Suggestions
            </CardTitle>
            <CardDescription>
              AI-powered recommendations to optimize your payment schedule
            </CardDescription>
          </div>
          {onApplyAll && atRiskExpenses.length === 0 && (
            <Button size="sm" variant="outline" onClick={onApplyAll}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Apply All
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {suggestions.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <Info className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No suggestions available</p>
            <p className="text-sm mt-1">Add expenses and income to get personalized recommendations</p>
          </div>
        ) : (
          suggestions.map((suggestion, index) => (
            <div
              key={index}
              className="flex items-start gap-3 p-3 rounded-lg border-2 hover:bg-gray-50 transition-colors"
            >
              <div className="mt-0.5">{getIcon(suggestion.type)}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-semibold text-sm">{suggestion.title}</h4>
                  <Badge variant="outline" className={getBadgeColor(suggestion.type)}>
                    {suggestion.type}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{suggestion.message}</p>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
