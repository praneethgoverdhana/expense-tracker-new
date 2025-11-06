# Implementation Guide

## Phase 1: Project Setup and Foundation

### 1.1 Initialize Next.js Project
```bash
npx create-next-app@latest expense-tracker --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
cd expense-tracker
```

### 1.2 Install Additional Dependencies
```bash
# UI Components and Styling
npm install @radix-ui/react-navigation-menu @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-select @radix-ui/react-tabs @radix-ui/react-calendar @radix-ui/react-popover
npm install class-variance-authority clsx tailwind-merge lucide-react

# Forms and Validation
npm install react-hook-form @hookform/resolvers zod

# Charts
npm install recharts

# Date Handling
npm install date-fns

# IndexedDB Wrapper
npm install dexie

# Additional UI Components
npm install @radix-ui/react-label @radix-ui/react-input @radix-ui/react-button @radix-ui/react-textarea @radix-ui/react-checkbox @radix-ui/react-switch
```

### 1.3 Configure ShadCN UI
```bash
npx shadcn-ui@latest init
npx shadcn-ui@latest add button card input label select textarea table dialog dropdown-menu navigation-menu tabs calendar popover switch checkbox
```

## Phase 2: Project Structure Setup

### 2.1 Create Directory Structure
```bash
mkdir -p src/components/{ui,charts,forms,layout}
mkdir -p src/lib/{db,calculations,validations,utils}
mkdir -p src/types
mkdir -p src/hooks
mkdir -p src/context
mkdir -p src/app/{dashboard,expenses,income,planner,settings}
```

### 2.2 Configure TypeScript Paths
Update `tsconfig.json`:
```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"],
      "@/components/*": ["./src/components/*"],
      "@/lib/*": ["./src/lib/*"],
      "@/types/*": ["./src/types/*"],
      "@/hooks/*": ["./src/hooks/*"],
      "@/context/*": ["./src/context/*"]
    }
  }
}
```

## Phase 3: Data Layer Implementation

### 3.1 Define Core Types (src/types/)
Create `expense.ts`, `income.ts`, `allocation.ts`, and `common.ts` with the interfaces defined in the architecture document.

### 3.2 IndexedDB Setup (src/lib/db/)
Create `database.ts` with Dexie configuration:
```typescript
import Dexie, { Table } from 'dexie';
import { RecurringExpense, IrregularExpense, Income, Settings } from '@/types';

export class ExpenseTrackerDB extends Dexie {
  recurringExpenses!: Table<RecurringExpense>;
  irregularExpenses!: Table<IrregularExpense>;
  income!: Table<Income>;
  settings!: Table<Settings>;

  constructor() {
    super('expense-tracker');
    this.version(1).stores({
      recurringExpenses: '++id, label, nextDueDate, amount, frequency',
      irregularExpenses: '++id, label, dueDate, amountMin, amountMax',
      income: '++id, source, amount',
      settings: '++key, value'
    });
  }
}

export const db = new ExpenseTrackerDB();
```

### 3.3 Database Operations (src/lib/db/)
Create separate files for CRUD operations:
- `expenses.ts` - Expense CRUD operations
- `income.ts` - Income CRUD operations
- `settings.ts` - Settings operations

## Phase 4: Calculation Engine

### 4.1 Proration Logic (src/lib/calculations/proration.ts)
```typescript
export function calculateMonthlyProration(expense: RecurringExpense): number {
  // Implementation as per architecture document
}

export function calculateIrregularProration(expense: IrregularExpense): { min: number; max: number } {
  // Implementation for irregular expenses
}
```

### 4.2 Salary Matching (src/lib/calculations/salary-matching.ts)
```typescript
export function findOptimalSalaryDate(dueDate: Date, salaryDates: Date[]): Date {
  // Implementation as per architecture document
}

export function generatePaymentSchedule(expenses: Expense[], income: Income[]): PaymentSchedule {
  // Generate optimal payment schedule
}
```

### 4.3 Monthly Allocations (src/lib/calculations/allocations.ts)
```typescript
export function calculateMonthlyAllocations(
  expenses: Expense[],
  income: Income[],
  months: number = 12
): MonthlyAllocation[] {
  // Calculate monthly allocations and projections
}
```

## Phase 5: State Management

### 5.1 App Context (src/context/AppContext.tsx)
```typescript
import React, { createContext, useContext, useReducer } from 'react';
import { AppState, AppAction } from '@/types';

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
```

### 5.2 Settings Context (src/context/SettingsContext.tsx)
Similar structure for user preferences and application settings.

## Phase 6: UI Components

### 6.1 Layout Components (src/components/layout/)
- `Sidebar.tsx` - Navigation sidebar
- `Header.tsx` - Application header
- `MainLayout.tsx` - Main layout wrapper

### 6.2 Form Components (src/components/forms/)
- `ExpenseForm.tsx` - Add/edit expense form
- `IncomeForm.tsx` - Add/edit income form
- `SettingsForm.tsx` - Settings form

### 6.3 Chart Components (src/components/charts/)
- `ExpenseBreakdownChart.tsx` - Expense breakdown pie chart
- `CashFlowChart.tsx` - Cash flow projection line chart
- `AllocationChart.tsx` - Monthly allocation bar chart

## Phase 7: Page Implementation

### 7.1 Dashboard (src/app/dashboard/page.tsx)
```typescript
'use client';

import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ExpenseBreakdownChart, CashFlowChart } from '@/components/charts';

export default function Dashboard() {
  const { state } = useApp();
  
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      
      {/* Headline Numbers */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Total Required</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Display total required amount */}
          </CardContent>
        </Card>
        {/* More cards */}
      </div>
      
      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ExpenseBreakdownChart data={state.calculations} />
        <CashFlowChart data={state.calculations} />
      </div>
    </div>
  );
}
```

### 7.2 Expenses Page (src/app/expenses/page.tsx)
Implement CRUD operations for recurring and irregular expenses.

### 7.3 Income Page (src/app/income/page.tsx)
Implement CRUD operations for income sources.

### 7.4 Planner Page (src/app/planner/page.tsx)
Create timeline/calendar view with payment recommendations.

### 7.5 Settings Page (src/app/settings/page.tsx)
Implement user preferences and application settings.

## Phase 8: Advanced Features

### 8.1 Data Validation (src/lib/validations/)
Create Zod schemas for all data types:
```typescript
export const recurringExpenseSchema = z.object({
  label: z.string().min(1, 'Label is required'),
  amount: z.number().positive('Amount must be positive'),
  frequency: z.enum(['monthly', 'quarterly', 'semi-annual', 'annual', 'custom']),
  nextDueDate: z.date(),
  // ... other fields
});
```

### 8.2 Custom Hooks (src/hooks/)
- `useIndexedDB.ts` - Database operations
- `useCalculations.ts` - Calculation triggers
- `useSettings.ts` - Settings management

### 8.3 Export Functionality
Implement PDF/Excel export if time permits.

## Phase 9: Polish and Optimization

### 9.1 Responsive Design
- Mobile-first approach
- Tailwind responsive utilities
- Component adaptability

### 9.2 Accessibility
- ARIA labels
- Keyboard navigation
- Screen reader support
- High contrast mode

### 9.3 Performance
- React.memo for expensive components
- useMemo for calculations
- Code splitting
- Lazy loading

## Development Workflow

1. **Setup Phase**: Follow Phase 1-2 completely
2. **Data Layer**: Implement Phase 3 before any UI work
3. **Core Logic**: Implement Phase 4 calculation engine
4. **State Management**: Set up Phase 5 contexts
5. **UI Foundation**: Create Phase 6 layout components
6. **Page Implementation**: Build Phase 7 pages one by one
7. **Advanced Features**: Add Phase 8 features
8. **Polish**: Complete Phase 9 optimization

## Testing Strategy

- Unit tests for calculation engine
- Component tests for UI components
- Integration tests for data flow
- E2E tests for critical user journeys
- Accessibility testing

## Deployment Preparation

- Environment variables configuration
- Build optimization
- Performance monitoring setup
- Error tracking implementation
- Analytics integration (optional)