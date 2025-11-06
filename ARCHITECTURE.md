# Technical Architecture: Advanced Recurring & Irregular Expense Tracker

## Technology Stack

- **Framework**: Next.js 14+ with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: ShadCN UI
- **Charts**: Recharts
- **Storage**: IndexedDB (client-side)
- **State Management**: React Context + useReducer
- **Date Handling**: date-fns
- **Form Handling**: React Hook Form + Zod validation

## Project Structure

```
expense-tracker/
├── app/                    # Next.js App Router pages
│   ├── dashboard/          # Dashboard page
│   ├── expenses/           # Expense management pages
│   ├── income/             # Income management pages
│   ├── planner/            # Planning/timeline page
│   ├── settings/           # Settings page
│   ├── globals.css         # Global styles
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Home page (redirects to dashboard)
├── components/             # Reusable UI components
│   ├── ui/                 # ShadCN UI components
│   ├── charts/             # Chart components
│   ├── forms/              # Form components
│   └── layout/             # Layout components
├── lib/                    # Utility functions and configurations
│   ├── db/                 # IndexedDB setup and operations
│   ├── calculations/       # Allocation calculation engine
│   ├── validations/        # Zod schemas
│   └── utils/              # General utilities
├── types/                  # TypeScript type definitions
│   ├── expense.ts
│   ├── income.ts
│   ├── allocation.ts
│   └── common.ts
├── hooks/                  # Custom React hooks
│   ├── useIndexedDB.ts
│   ├── useCalculations.ts
│   └── useSettings.ts
├── context/                # React Context providers
│   ├── AppContext.tsx
│   └── SettingsContext.tsx
└── public/                 # Static assets
```

## Data Models

### Core Types

```typescript
// Expense Types
interface RecurringExpense {
  id: string;
  label: string;
  amount: number;
  frequency: 'monthly' | 'quarterly' | 'semi-annual' | 'annual' | 'custom';
  customFrequencyMonths?: number;
  nextDueDate: Date;
  notes?: string;
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
}

interface IrregularExpense {
  id: string;
  label: string;
  amountType: 'fixed' | 'range';
  amountMin?: number;
  amountMax?: number;
  amountFixed?: number;
  dueDate: Date;
  notes?: string;
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
}

// Income Types
interface Income {
  id: string;
  source: string;
  amount: number;
  salaryDates: Date[];
  notes?: string;
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
}

// Calculation Results
interface MonthlyAllocation {
  month: Date;
  totalRequired: number;
  totalIncome: number;
  netAvailable: number;
  expenses: ExpenseAllocation[];
  riskLevel: 'low' | 'medium' | 'high';
}

interface ExpenseAllocation {
  expenseId: string;
  expenseLabel: string;
  amount: number;
  recommendedPaymentDate: Date;
  recommendedSalaryDate: Date;
  daysUntilDue: number;
}
```

## Core Components Architecture

### 1. Data Layer (lib/db/)
- **IndexedDB Setup**: Database schema and initialization
- **CRUD Operations**: Functions for expenses, income, and settings
- **Data Migration**: Version management for schema changes

### 2. Calculation Engine (lib/calculations/)
- **Proration Logic**: Calculate monthly requirements for different frequencies
- **Salary Matching**: Optimal payment date to salary mapping
- **Cash Flow Projection**: 6-12 month forecasting
- **Risk Assessment**: Identify potential shortfalls

### 3. UI Components
- **Layout Components**: Sidebar navigation, header, responsive containers
- **Form Components**: Expense/income forms with validation
- **Chart Components**: Recharts wrappers for expense breakdowns
- **Table Components**: Sortable, filterable data tables
- **Calendar Component**: Visual payment timeline

## Key Algorithms

### Expense Proration
```typescript
function calculateMonthlyProration(expense: RecurringExpense): number {
  const { amount, frequency, customFrequencyMonths } = expense;
  
  switch (frequency) {
    case 'monthly': return amount;
    case 'quarterly': return amount / 3;
    case 'semi-annual': return amount / 6;
    case 'annual': return amount / 12;
    case 'custom': return amount / (customFrequencyMonths || 1);
    default: return amount;
  }
}
```

### Optimal Salary Matching
```typescript
function findOptimalSalaryDate(
  dueDate: Date,
  salaryDates: Date[]
): Date {
  // Find the latest salary date before the due date
  // Minimize idle cash while ensuring timely payment
  return salaryDates
    .filter(date => date <= dueDate)
    .sort((a, b) => b.getTime() - a.getTime())[0];
}
```

## State Management

### App Context Structure
```typescript
interface AppState {
  expenses: {
    recurring: RecurringExpense[];
    irregular: IrregularExpense[];
  };
  income: Income[];
  calculations: MonthlyAllocation[];
  loading: boolean;
  error: string | null;
}

type AppAction = 
  | { type: 'ADD_RECURRING_EXPENSE'; payload: RecurringExpense }
  | { type: 'UPDATE_RECURRING_EXPENSE'; payload: RecurringExpense }
  | { type: 'DELETE_RECURRING_EXPENSE'; payload: string }
  | { type: 'ADD_IRREGULAR_EXPENSE'; payload: IrregularExpense }
  | { type: 'UPDATE_IRREGULAR_EXPENSE'; payload: IrregularExpense }
  | { type: 'DELETE_IRREGULAR_EXPENSE'; payload: string }
  | { type: 'ADD_INCOME'; payload: Income }
  | { type: 'UPDATE_INCOME'; payload: Income }
  | { type: 'DELETE_INCOME'; payload: string }
  | { type: 'RECALCULATE' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };
```

## IndexedDB Schema

```typescript
const DB_NAME = 'expense-tracker';
const DB_VERSION = 1;

const stores = {
  recurringExpenses: 'id',
  irregularExpenses: 'id',
  income: 'id',
  settings: 'key'
};
```

## Implementation Phases

### Phase 1: Foundation
1. Project setup with Next.js, TypeScript, Tailwind
2. ShadCN UI configuration
3. Basic project structure
4. IndexedDB setup

### Phase 2: Core Data Management
1. Data models and types
2. CRUD operations for expenses and income
3. Basic UI forms and tables
4. Data persistence

### Phase 3: Calculation Engine
1. Proration logic implementation
2. Salary matching algorithm
3. Monthly allocation calculations
4. Risk assessment logic

### Phase 4: User Interface
1. Dashboard with key metrics
2. Expense and income management pages
3. Planner with timeline view
4. Settings page

### Phase 5: Polish & Enhancement
1. Charts and visualizations
2. Responsive design
3. Accessibility improvements
4. Error handling and validation
5. Export functionality (if time permits)

## Performance Considerations

- **Memoization**: Use React.memo and useMemo for expensive calculations
- **Virtual Scrolling**: For large data tables
- **IndexedDB Optimization**: Efficient queries and indexing
- **Code Splitting**: Lazy load routes and heavy components
- **Debounced Updates**: Prevent excessive recalculations during data entry

## Accessibility Features

- WCAG 2.1 AA compliance
- Keyboard navigation support
- Screen reader friendly markup
- High contrast color scheme
- Focus management
- ARIA labels and descriptions

## Future Extensibility

- Plugin architecture for custom calculation rules
- API integration points for future backend
- Theme system for customization
- Import/export data formats
- Multi-currency support
- Advanced reporting features