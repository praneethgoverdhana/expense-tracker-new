/**
 * Risk Assessment Engine
 *
 * Evaluates the risk level of expense payments based on:
 * - Days until due
 * - Idle days (money availability time)
 * - Salary sufficiency
 * - Payment timing confidence
 */

import type { RiskLevel } from "@/types/common";
import type { SalaryMatch } from "./salary-matching";

/**
 * Risk assessment result for an expense
 */
export interface RiskAssessment {
  expenseId: string;
  expenseLabel: string;
  riskLevel: RiskLevel;
  riskScore: number; // 0-100 (0 = no risk, 100 = highest risk)
  riskFactors: string[];
  recommendations: string[];
  status: "optimal" | "early" | "late" | "at-risk";
}

/**
 * Calculate risk score for an expense (0-100)
 *
 * Risk factors:
 * - Days until due (less time = more risk)
 * - Idle days (negative = high risk, low positive = medium risk)
 * - Salary confidence (low confidence = more risk)
 * - Payment timing
 *
 * @param match - Salary match result
 * @param currentDate - Current date
 * @returns Risk score (0-100)
 */
function calculateRiskScore(match: SalaryMatch): number {
  let riskScore = 0;

  // Factor 1: Days until due (40 points max)
  // Risk increases as we get closer to due date
  if (match.daysUntilDue < 0) {
    // Past due - maximum risk
    riskScore += 40;
  } else if (match.daysUntilDue === 0) {
    // Due today - very high risk
    riskScore += 35;
  } else if (match.daysUntilDue <= 3) {
    // Due very soon - high risk
    riskScore += 30;
  } else if (match.daysUntilDue <= 7) {
    // Due within a week - medium-high risk
    riskScore += 20;
  } else if (match.daysUntilDue <= 14) {
    // Due within 2 weeks - medium risk
    riskScore += 10;
  } else if (match.daysUntilDue <= 30) {
    // Due within a month - low risk
    riskScore += 5;
  }
  // More than 30 days out - minimal risk (0 points)

  // Factor 2: Idle days (30 points max)
  // Negative idle days = salary comes after due date (very risky)
  // Low idle days = tight timing (medium risk)
  // High idle days = comfortable buffer (low risk)
  if (match.idleDays < 0) {
    // Salary after due date - maximum risk
    riskScore += 30;
  } else if (match.idleDays === 0) {
    // Same day - high risk
    riskScore += 25;
  } else if (match.idleDays <= 2) {
    // Very tight timing - medium-high risk
    riskScore += 20;
  } else if (match.idleDays <= 5) {
    // Tight timing - medium risk
    riskScore += 15;
  } else if (match.idleDays <= 10) {
    // Reasonable buffer - low-medium risk
    riskScore += 5;
  } else if (match.idleDays <= 30) {
    // Good buffer - minimal risk
    riskScore += 2;
  }
  // Idle days > 30 considered optimal (0 points)

  // Factor 3: Confidence level (20 points max)
  if (match.confidence === "low") {
    riskScore += 20;
  } else if (match.confidence === "medium") {
    riskScore += 10;
  }
  // High confidence = 0 points

  // Factor 4: Salary sufficiency (10 points max)
  // If expense is more than 50% of salary, add risk
  const expenseToSalaryRatio = match.expenseAmount / match.salaryAmount;
  if (expenseToSalaryRatio > 0.8) {
    // Expense is 80%+ of salary - high risk
    riskScore += 10;
  } else if (expenseToSalaryRatio > 0.5) {
    // Expense is 50-80% of salary - medium risk
    riskScore += 5;
  }

  return Math.min(100, riskScore);
}

/**
 * Determine risk level from risk score
 *
 * @param riskScore - Risk score (0-100)
 * @returns Risk level
 */
function getRiskLevel(riskScore: number): RiskLevel {
  if (riskScore >= 60) return "high";
  if (riskScore >= 30) return "medium";
  return "low";
}

/**
 * Determine payment status
 *
 * @param match - Salary match result
 * @param riskScore - Risk score
 * @returns Payment status
 */
function getPaymentStatus(
  match: SalaryMatch,
  riskScore: number
): "optimal" | "early" | "late" | "at-risk" {
  // At-risk: High risk score or negative idle days
  if (riskScore >= 60 || match.idleDays < 0) {
    return "at-risk";
  }

  // Late: Due within 3 days or past due
  if (match.daysUntilDue <= 3) {
    return "late";
  }

  // Early: More than 30 idle days
  if (match.idleDays > 30) {
    return "early";
  }

  // Optimal: Everything else
  return "optimal";
}

/**
 * Generate risk factors list
 *
 * @param match - Salary match result
 * @param riskScore - Risk score
 * @returns Array of risk factor descriptions
 */
function generateRiskFactors(match: SalaryMatch): string[] {
  const factors: string[] = [];

  // Days until due
  if (match.daysUntilDue < 0) {
    factors.push(`PAST DUE by ${Math.abs(match.daysUntilDue)} days`);
  } else if (match.daysUntilDue <= 3) {
    factors.push(`Due in ${match.daysUntilDue} days`);
  } else if (match.daysUntilDue <= 7) {
    factors.push(`Due within a week`);
  }

  // Idle days
  if (match.idleDays < 0) {
    factors.push(`Salary arrives ${Math.abs(match.idleDays)} days AFTER due date`);
  } else if (match.idleDays <= 2) {
    factors.push(`Very tight timing (${match.idleDays} day buffer)`);
  } else if (match.idleDays <= 5) {
    factors.push(`Tight timing (${match.idleDays} day buffer)`);
  }

  // Confidence
  if (match.confidence === "low") {
    factors.push("Low confidence in salary match");
  } else if (match.confidence === "medium") {
    factors.push("Medium confidence in salary match");
  }

  // Salary sufficiency
  const ratio = match.expenseAmount / match.salaryAmount;
  if (ratio > 0.8) {
    factors.push(`Expense is ${(ratio * 100).toFixed(0)}% of salary`);
  } else if (ratio > 0.5) {
    factors.push(`Expense is ${(ratio * 100).toFixed(0)}% of salary (significant portion)`);
  }

  return factors;
}

/**
 * Generate recommendations based on risk assessment
 *
 * @param match - Salary match result
 * @param riskLevel - Risk level
 * @returns Array of recommendation strings
 */
function generateRecommendations(match: SalaryMatch, riskLevel: RiskLevel): string[] {
  const recommendations: string[] = [];

  // Recommendations based on risk level
  if (riskLevel === "high") {
    if (match.idleDays < 0) {
      recommendations.push("URGENT: Find alternative income source or adjust due date");
      recommendations.push("Contact biller to negotiate payment date");
    } else if (match.daysUntilDue < 0) {
      recommendations.push("URGENT: Payment is overdue - pay immediately");
    } else if (match.daysUntilDue <= 3) {
      recommendations.push("Pay as soon as possible");
      recommendations.push("Set up payment reminder for tomorrow");
    }
  } else if (riskLevel === "medium") {
    if (match.idleDays <= 2) {
      recommendations.push("Schedule payment 1-2 days after salary arrives");
    } else if (match.daysUntilDue <= 7) {
      recommendations.push("Schedule payment within the next few days");
    }
  } else {
    // Low risk
    if (match.idleDays > 30) {
      recommendations.push("Consider paying closer to due date to maximize cash on hand");
    } else {
      recommendations.push(`Pay around ${match.recommendedPaymentDate.toLocaleDateString()}`);
    }
  }

  // Additional recommendations based on salary ratio
  const ratio = match.expenseAmount / match.salaryAmount;
  if (ratio > 0.8) {
    recommendations.push("This expense is a large portion of this salary - plan accordingly");
  }

  // Confidence-based recommendations
  if (match.confidence === "low") {
    recommendations.push("Review income schedule for accuracy");
  }

  return recommendations;
}

/**
 * Assess risk for a single expense
 *
 * @param match - Salary match result
 * @param currentDate - Current date
 * @returns Risk assessment result
 */
export function assessExpenseRisk(
  match: SalaryMatch
): RiskAssessment {
  const riskScore = calculateRiskScore(match);
  const riskLevel = getRiskLevel(riskScore);
  const status = getPaymentStatus(match, riskScore);
  const riskFactors = generateRiskFactors(match);
  const recommendations = generateRecommendations(match, riskLevel);

  return {
    expenseId: match.expenseId,
    expenseLabel: match.expenseLabel,
    riskLevel,
    riskScore,
    riskFactors,
    recommendations,
    status,
  };
}

/**
 * Assess risk for multiple expenses
 *
 * @param matches - Array of salary matches
 * @param currentDate - Current date
 * @returns Array of risk assessments
 */
export function assessExpensesRisk(
  matches: SalaryMatch[]
): RiskAssessment[] {
  return matches.map((match) => assessExpenseRisk(match));
}

/**
 * Get summary statistics for risk assessments
 *
 * @param assessments - Array of risk assessments
 * @returns Risk summary statistics
 */
export function getRiskSummary(assessments: RiskAssessment[]): {
  totalExpenses: number;
  highRiskCount: number;
  mediumRiskCount: number;
  lowRiskCount: number;
  atRiskCount: number;
  averageRiskScore: number;
  highestRiskExpense: RiskAssessment | null;
} {
  const highRiskCount = assessments.filter((a) => a.riskLevel === "high").length;
  const mediumRiskCount = assessments.filter((a) => a.riskLevel === "medium").length;
  const lowRiskCount = assessments.filter((a) => a.riskLevel === "low").length;
  const atRiskCount = assessments.filter((a) => a.status === "at-risk").length;

  const averageRiskScore =
    assessments.length > 0
      ? assessments.reduce((sum, a) => sum + a.riskScore, 0) / assessments.length
      : 0;

  const highestRiskExpense =
    assessments.length > 0
      ? assessments.reduce((highest, current) =>
          current.riskScore > highest.riskScore ? current : highest
        )
      : null;

  return {
    totalExpenses: assessments.length,
    highRiskCount,
    mediumRiskCount,
    lowRiskCount,
    atRiskCount,
    averageRiskScore: Math.round(averageRiskScore),
    highestRiskExpense,
  };
}

/**
 * Filter expenses by risk level
 *
 * @param assessments - Array of risk assessments
 * @param riskLevel - Risk level to filter by
 * @returns Filtered assessments
 */
export function filterByRiskLevel(
  assessments: RiskAssessment[],
  riskLevel: RiskLevel
): RiskAssessment[] {
  return assessments.filter((a) => a.riskLevel === riskLevel);
}

/**
 * Get at-risk expenses (high priority items)
 *
 * @param assessments - Array of risk assessments
 * @returns At-risk assessments sorted by risk score (highest first)
 */
export function getAtRiskExpenses(assessments: RiskAssessment[]): RiskAssessment[] {
  return assessments
    .filter((a) => a.status === "at-risk")
    .sort((a, b) => b.riskScore - a.riskScore);
}
