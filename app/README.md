# Expense Tracker

A comprehensive, production-ready expense tracking application with intelligent payment scheduling based on income cycles.

**Version:** 1.0.0
**Status:** ✅ Production Ready
**Last Updated:** 2025-11-03

---

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Functional Requirements](#functional-requirements)
- [Architecture](#architecture)
- [Development Guide](#development-guide)
- [Testing](#testing)
- [Deployment](#deployment)
- [License](#license)

---

## ✨ Features

### Core Functionality
- ✅ **Recurring & Irregular Expense Management** - Track both predictable and one-time expenses
- ✅ **Multiple Salary Dates** - Support for multiple income payments per month
- ✅ **Smart Payment Scheduling** - Automatically match expenses to income dates
- ✅ **Cash Flow Projections** - 6-12 month financial forecasts
- ✅ **Risk Assessment** - Identify at-risk payments before they're due
- ✅ **Interactive Dashboard** - Visual metrics, charts, and calendar views
- ✅ **Data Export/Import** - Full backup and restore capabilities

### Technical Highlights
- 🎨 **Modern UI** - ShadCN UI components with Tailwind CSS
- 📱 **Responsive Design** - Works seamlessly on mobile, tablet, and desktop
- ♿ **Accessible** - WCAG 2.1 AA compliant
- 🔒 **Type-Safe** - Full TypeScript with strict mode
- ⚡ **Optimized Performance** - Dynamic imports, React.memo, useMemo
- 💾 **Client-Side Storage** - IndexedDB for offline-first experience
- 🌙 **Dark Mode Ready** - Theme support built-in

---

## 🛠️ Tech Stack

### Core
- **Framework:** [Next.js 16.0.1](https://nextjs.org/) (App Router)
- **Language:** [TypeScript](https://www.typescriptlang.org/) (Strict Mode)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **UI Components:** [ShadCN UI](https://ui.shadcn.com/)

### Libraries
- **Forms:** react-hook-form + Zod validation
- **Charts:** Recharts
- **Database:** IndexedDB via Dexie
- **Date Utilities:** date-fns
- **Icons:** Lucide React
- **Notifications:** Sonner

### Development
- **Build Tool:** Turbopack
- **Type Checking:** TypeScript 5.x
- **Linting:** ESLint + Prettier
- **Package Manager:** npm

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18.17 or later
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/expense-tracker.git
   cd expense-tracker/app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   ```
   http://localhost:3000
   ```

### Available Scripts

```bash
# Development
npm run dev          # Start dev server with Turbopack
npm run build        # Create production build
npm run start        # Start production server
npm run lint         # Run ESLint

# Type Checking
npx tsc --noEmit     # Check TypeScript errors
```

---

## 📁 Project Structure

```
app/
├── src/
│   ├── app/                      # Next.js App Router pages
│   │   ├── dashboard/            # Dashboard page (FR5)
│   │   ├── expenses/             # Expense management (FR1)
│   │   ├── income/               # Income management (FR2)
│   │   ├── planner/              # Payment planner (FR4)
│   │   ├── settings/             # Settings page
│   │   ├── debug/                # CRUD testing page
│   │   └── test-calculations/    # Calculation verification
│   ├── components/               # React components
│   │   ├── ui/                   # ShadCN UI components
│   │   ├── layout/               # Layout components (Sidebar, Header)
│   │   ├── dashboard/            # Dashboard components
│   │   ├── charts/               # Chart components (Recharts)
│   │   ├── forms/                # Form components
│   │   ├── expenses/             # Expense components
│   │   ├── income/               # Income components
│   │   ├── planner/              # Planner components
│   │   └── settings/             # Settings components
│   ├── lib/                      # Core libraries
│   │   ├── calculations/         # Calculation engine (FR3, FR4, FR6)
│   │   ├── db/                   # Database layer (IndexedDB)
│   │   └── validations/          # Zod schemas
│   ├── types/                    # TypeScript type definitions
│   ├── hooks/                    # Custom React hooks
│   ├── context/                  # React Context providers
│   └── constants/                # Application constants
├── public/                       # Static assets
├── package.json                  # Dependencies
├── tsconfig.json                 # TypeScript config
└── README.md                     # This file

../                               # Root directory
├── wireframes/                   # UI wireframes
├── PRD.md                        # Product requirements
├── ARCHITECTURE.md               # Technical architecture
├── IMPLEMENTATION_PLAN.md        # Implementation progress
├── TESTING_CHECKLIST.md          # Manual testing guide
└── TEST_RESULTS.md               # Test verification report
```

---

## 📖 Functional Requirements

### FR1: Recurring and Irregular Expense Management
Manage expenses with full CRUD operations, including:
- Name, amount, frequency, due date, category, tags, notes
- Frequency options: Monthly, Quarterly, Semi-Annual, Annual, Custom
- Irregular expenses with fixed amount OR min/max range
- Search and filter by name, category, type

**Implementation:** `/src/app/expenses/page.tsx`

### FR2: Multiple Salary Dates per Income Source
Support multiple income payments per month:
- Add/remove salary dates dynamically
- Chronological date validation
- Payment schedule with "Paid", "Next", and future badges
- Monthly income calculation based on current month

**Implementation:** `/src/app/income/page.tsx`

### FR3: Proration Calculation
Automatically calculate monthly proration for non-monthly expenses:
- Monthly: amount ÷ 1
- Quarterly: amount ÷ 3
- Semi-Annual: amount ÷ 6
- Annual: amount ÷ 12
- Custom: amount ÷ customMonths

**Implementation:** `/src/lib/calculations/proration.ts`

### FR4: Salary-to-Expense Matching with Idle Days
Smart algorithm to match each expense to the optimal salary date:
- Find nearest prior salary date to minimize idle days
- Display explicit linkage in timeline view
- Calculate idle days (days between salary receipt and payment)
- Color-code idle days: green (≤14 days), yellow (>14 days)
- Show days until due with red highlight if <7 days

**Implementation:** `/src/lib/calculations/salary-matching.ts`, `/src/components/planner/Timeline.tsx`

### FR5: Dashboard with Summary Metrics
Comprehensive dashboard with:
- 4 metric cards: Total Income, Required Allocation, Net Savings, At-Risk Bills
- Income vs Allocation bar chart (6/12 months)
- Category breakdown pie chart
- Projection table with status badges
- Upcoming payments list and calendar view

**Implementation:** `/src/app/dashboard/page.tsx`

### FR6: 6-12 Month Projections and Breakdown
Generate detailed cash flow projections:
- Month-by-month: income, expenses, net cash flow, running balance
- Status badges: Surplus (green), Deficit (red), Neutral (gray)
- Trend analysis (vs previous month)
- Category breakdown by allocation

**Implementation:** `/src/lib/calculations/projections.ts`

### FR7: Export Functionality
Full data backup and restore:
- Export to JSON with timestamp
- Import from JSON with validation
- Dashboard export button
- Settings data management UI

**Implementation:** `/src/lib/db/schema.ts`, `/src/hooks/useIndexedDB.ts`

---

## 🏗️ Architecture

### Data Flow

```
┌─────────────────────┐
│   User Interface    │
│  (React Components) │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Context Providers  │
│  (AppContext,       │
│   SettingsContext)  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│    Repositories     │
│ (expense-repo,      │
│  income-repo,       │
│  settings-repo)     │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│     IndexedDB       │
│  (Dexie wrapper)    │
└─────────────────────┘
```

### Calculation Flow

```
┌─────────────────────┐
│   User Input        │
│ (Expenses, Income)  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   Orchestrator      │
│  calculateAll()     │
└──────────┬──────────┘
           │
           ├──► Proration Calculator (FR3)
           │
           ├──► Salary Matching (FR4)
           │
           ├──► Risk Assessment
           │
           └──► Projections (FR6)
                     │
                     ▼
           ┌─────────────────────┐
           │ CalculationResult   │
           │ (Dashboard Data)    │
           └─────────────────────┘
```

---

## 💻 Development Guide

### Database Operations

Use repositories for all database operations:

```typescript
import { recurringExpenseRepo } from "@/lib/db/expense-repository";

// Create
const id = await recurringExpenseRepo.create(expense);

// Read
const expense = await recurringExpenseRepo.getById(id);
const all = await recurringExpenseRepo.getAll();

// Update
await recurringExpenseRepo.update(id, { name: "New Name" });

// Delete
await recurringExpenseRepo.delete(id);
```

### Form Validation

All forms use Zod schemas:

```typescript
import { z } from "zod";

const mySchema = z.object({
  name: z.string().min(1, "Name is required"),
  amount: z.number().positive("Amount must be positive"),
  date: z.date(),
});

// Use with react-hook-form
const form = useForm({
  resolver: zodResolver(mySchema),
  defaultValues: { /* ... */ },
});
```

### Styling Guidelines

- Use Tailwind utility classes
- Follow mobile-first responsive design
- Use semantic color names from theme
- Maintain 2px border design pattern
- Use ShadCN variants for consistency

---

## 🧪 Testing

### Manual Testing

Use the comprehensive checklist:
```bash
# View testing checklist
cat ../TESTING_CHECKLIST.md

# View test results
cat ../TEST_RESULTS.md
```

### Test Pages

- **CRUD Testing:** http://localhost:3000/debug
- **Calculation Testing:** http://localhost:3000/test-calculations

### TypeScript Verification

```bash
npx tsc --noEmit
```

### Production Build

```bash
npm run build
```

Expected output:
- ✅ Compilation successful in <5s
- ✅ All 11 routes prerendered
- ✅ No TypeScript errors
- ✅ No build warnings

---

## 🚢 Deployment

### Build for Production

```bash
npm run build
npm run start
```

### Deployment Options

1. **Vercel (Recommended)**
   - Connect GitHub repository
   - Automatic deployments on push
   - Zero configuration needed

2. **Netlify**
   - Build command: `npm run build`
   - Publish directory: `.next`

3. **Self-Hosted**
   - Build with `npm run build`
   - Serve with `npm run start`
   - Use PM2 for process management

---

## 📚 Additional Documentation

- **Product Requirements:** See `../PRD.md`
- **Architecture:** See `../ARCHITECTURE.md`
- **Implementation Plan:** See `../IMPLEMENTATION_PLAN.md`
- **System Flow:** See `../SYSTEM_FLOW.md`
- **Wireframes:** See `../wireframes/`

---

## 📝 License

This project is private and proprietary.

---

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - React framework
- [ShadCN UI](https://ui.shadcn.com/) - Component library
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS
- [Recharts](https://recharts.org/) - Charting library
- [Dexie](https://dexie.org/) - IndexedDB wrapper

---

**Built with ❤️ using Next.js and TypeScript**

**Version:** 1.0.0
**Last Updated:** 2025-11-03
