
# Product Requirements Document: Advanced Recurring & Irregular Expense Tracker

## Overview

A power-user-focused web application for tracking and forecasting subscription, recurring, and irregular expenses, automatically calculating monthly allocation needs, mapping payments to the optimal salary date, and dynamically reporting net savings capacity.

- **Tech stack:** React, NextJS, Tailwind CSS, ShadCN UI

## Core Problem Statement

People with complex income and expense situations (multiple incomes, varied due dates, unpredictable outflows) can’t easily tell how much to set aside each month to ensure all obligations are met, nor confidently map income coverage to payment due dates. No user-friendly, privacy-conscious web app currently performs this analysis in a customizable, clear manner.

## Goals

- Enable users to track all subscriptions, recurring, and irregular (one-off/flexible) expenses.
- Allow for complex salary/income schedules (multiple sources, variable dates per month).
- Calculate, for every month:
    - The exact minimum (and maximum, if variable) amount to set aside for all future obligations.
    - Surplus available for savings after obligations.
    - Best salary from which to pay each expense, minimizing idle cash and avoiding late fees.
- Surface insights with visually clean dashboards and actionable alerts.

## User Stories

- As a user, I want to add/edit/delete recurring and irregular expenses, specifying amount, frequency, and due date.
- As a user, I want to specify salary amounts and multiple income dates per month.
- As a user, I want to see how much to set aside each month, visually broken down by expense type and next due-dates.
- As a user, I want clear recommendations on when to pay each expense from which salary cycle.
- As a user, I want to identify unallocated/free cash each month to allocate to savings or discretionary spending.

## Key Features

### Data Models

- **Recurring Expense**
    - Label
    - Amount
    - Frequency (monthly, quarterly, semi-annual, annual, custom in months)
    - Next Due Date
    - Notes/Tags

- **Irregular Expense**
    - Label
    - Amount (min/max or fixed)
    - Due Date
    - Notes/Tags

- **Income**
    - Source
    - Amount
    - Salary Date(s), supports multiple per month
    - Notes/Tags

### Core Calculations

- For each recurring and irregular expense: Prorate amount monthly according to frequency and time until next due.
- For irregulars, support a range (min/max), showing reserve logic for safe upper/lower bounds.
- Match each expense’s next due date to the latest salary date before due and recommend ideal payment date.
- Aggregate required allocations monthly and net against incoming salaries for “free” savings amount.
- Visual summaries: breakdown chart of expenses, projected cash flow, upcoming payment deadlines, and warnings for shortfall risk.

### User Interface

#### Pages

- **Dashboard:** Headline numbers (total needed, net available, at-risk bills), graph of required allocations vs. income, calendar of obligations.
- **Expenses:** Data tables and CRUD (create/read/update/delete) views for all recurring/irregular expenses, with filters and sorting.
- **Income:** Data tables and entry for multiple income streams and pay cycles.
- **Planner:** Timeline/calendar matching expenses to suggested salary cycles, “when to pay” prompts, projected cash on hand post-payment.
- **Settings:** Preferences (currency, first-of-month logic, custom categories/tags).

#### UX Features

- Side navigation (ShadCN)
- Responsive design (Tailwind CSS best practices)
- Input validation & inline error states
- Accessible color palette and high contrast by default
- Polished, professional appearance with attention to typography and whitespace

### Functional Requirements

**FR1:** Users can add, edit, and remove recurring and irregular expenses with all required fields.  
**FR2:** Users can input one or more incoming salary/income events per month.  
**FR3:** System calculates proration logic for annual, quarterly, monthly, and arbitrary frequencies for each expense, surfacing monthly reserve needed.  
**FR4:** For each expense, the system links to the most optimal prior salary date for payment, to minimize idle fund holding and flag high-risk delays.  
**FR5:** Dashboard summarizes: total required allocation, net income, net savings capacity, and upcoming payments.  
**FR6:** Visual report/chart of allocation breakdown and cash flow timeline for 6-12 months.  
**FR7:** User can export reports to PDF/Excel (future version; optional for v1).  

### Non-Functional Requirements

- Built with React, NextJS App Router, Tailwind CSS, ShadCN components.
- All UI fully responsive (mobile to desktop).
- Clean code and accessible markup as per WCAG 2.1 standards.
- Client-side operation only for v1 (privacy; optional API/data export in future).

### Out-of-Scope (V1)

- API integration, authentication, and user accounts (unless scoped explicitly).
- Automated import from banks, email receipts, or Plaid.
- Notification system (may be a future enhancement).

## Flows

1. **Expense Entry:**  
   User enters a new expense (recurring or irregular) → specifies frequency/details → system instantly recalculates allocation and payment timeline.

2. **Income Entry:**  
   User adds salary/income (can repeat per month or enter irregular dates) → system recalculates matching for payment schedule.

3. **Review Dashboard:**  
   User views current month’s required set-aside, free funds, upcoming due-dates, and recommendations for which salary to tap for each payment.

4. **Edit Cycle:**  
   When user edits an expense/income/date, recalculation is instantaneous and all views update accordingly.

## KPIs & Success Metrics

- User setup time < 10 minutes
- Zero missed/late-obligations after setup (system flags any at risk)
- 90% of users can see and understand their “set aside” needs at a glance
- 90% user rating on clarity of allocation timeline and payment recommendations

## Technical Implementation

- Use React function components, NextJS app directory routing, TypeScript for all data models.
- Tailwind CSS for styling, leveraging ShadCN UI for navigation, date pickers, forms, tables.
- All calculation logic resides on client for launch; clearly separate calculation and presentation layers for testability.
- Structure codebase with domains for Expenses, Incomes, Allocation Engine, and UI components.
- Follow best practices for accessibility and mobile-first layout.
- All text, colors, and layout to closely follow modern, professional SaaS benchmarks.

***
