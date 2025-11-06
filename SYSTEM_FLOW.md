# System Flow Diagram

## Application Data Flow

```mermaid
graph TD
    A[User Interface] --> B[React Context]
    B --> C[IndexedDB Storage]
    B --> D[Calculation Engine]
    D --> E[Allocation Results]
    E --> A
    
    F[Expense Forms] --> B
    G[Income Forms] --> B
    H[Settings Forms] --> B
    
    I[Dashboard] --> E
    J[Expenses Page] --> C
    K[Income Page] --> C
    L[Planner Page] --> E
    M[Settings Page] --> C
```

## Core Calculation Flow

```mermaid
graph LR
    A[Recurring Expenses] --> D[Calculation Engine]
    B[Irregular Expenses] --> D
    C[Income Data] --> D
    D --> E[Proration Logic]
    E --> F[Salary Matching]
    F --> G[Risk Assessment]
    G --> H[Monthly Allocations]
    H --> I[Dashboard Display]
    H --> J[Planner Display]
```

## Component Interaction

```mermaid
graph TB
    subgraph "UI Layer"
        A[Dashboard]
        B[Expenses]
        C[Income]
        D[Planner]
        E[Settings]
    end
    
    subgraph "State Management"
        F[App Context]
        G[Settings Context]
    end
    
    subgraph "Data Layer"
        H[IndexedDB]
        I[Calculation Engine]
    end
    
    A --> F
    B --> F
    C --> F
    D --> F
    E --> G
    
    F --> H
    F --> I
    G --> H
    
    I --> F
    H --> F
```

## User Interaction Flow

```mermaid
sequenceDiagram
    participant U as User
    participant UI as UI Component
    participant C as Context
    participant DB as IndexedDB
    participant CE as Calculation Engine
    
    U->>UI: Add/Edit Expense
    UI->>C: Dispatch Action
    C->>DB: Save Data
    C->>CE: Trigger Recalculation
    CE->>C: Return Results
    C->>UI: Update State
    UI->>U: Display Updated View
```

## Data Model Relationships

```mermaid
erDiagram
    RecurringExpense {
        string id
        string label
        number amount
        string frequency
        date nextDueDate
        string notes
        array tags
    }
    
    IrregularExpense {
        string id
        string label
        string amountType
        number amountMin
        number amountMax
        number amountFixed
        date dueDate
        string notes
        array tags
    }
    
    Income {
        string id
        string source
        number amount
        array salaryDates
        string notes
        array tags
    }
    
    MonthlyAllocation {
        date month
        number totalRequired
        number totalIncome
        number netAvailable
        array expenses
        string riskLevel
    }
    
    ExpenseAllocation {
        string expenseId
        string expenseLabel
        number amount
        date recommendedPaymentDate
        date recommendedSalaryDate
        number daysUntilDue
    }
    
    RecurringExpense ||--o{ ExpenseAllocation : generates
    IrregularExpense ||--o{ ExpenseAllocation : generates
    Income ||--o{ MonthlyAllocation : funds
    MonthlyAllocation ||--o{ ExpenseAllocation : contains