# Expense Tracker - Testing Checklist

**Project:** Expense Tracker Web Application
**Version:** 1.0.0
**Date:** 2025-11-03
**Status:** Testing Phase

---

## Table of Contents
1. [Functional Requirements Testing](#functional-requirements-testing)
2. [CRUD Operations Testing](#crud-operations-testing)
3. [UI/UX Testing](#uiux-testing)
4. [Responsive Design Testing](#responsive-design-testing)
5. [Accessibility Testing](#accessibility-testing)
6. [Browser Compatibility Testing](#browser-compatibility-testing)
7. [Error Handling Testing](#error-handling-testing)
8. [Performance Testing](#performance-testing)
9. [Data Persistence Testing](#data-persistence-testing)

---

## Functional Requirements Testing

### FR1: Recurring and Irregular Expense Management
- [ ] **Add Recurring Expense**
  - [ ] Can add expense with all fields (name, amount, frequency, due date, category, tags, notes)
  - [ ] Frequency selector works (Monthly, Quarterly, Semi-Annual, Annual, Custom)
  - [ ] Custom frequency input appears when "Custom" selected
  - [ ] Due date picker works correctly
  - [ ] Category dropdown populated from settings
  - [ ] Tags selector works
  - [ ] Validation: Name required
  - [ ] Validation: Amount must be positive
  - [ ] Toast notification on success
  - [ ] Expense appears in table immediately

- [ ] **Add Irregular Expense**
  - [ ] Can add expense with fixed amount
  - [ ] Can add expense with min/max range
  - [ ] Due date picker works
  - [ ] Category and tags work
  - [ ] Validation: Name required
  - [ ] Validation: Fixed amount OR range required
  - [ ] Validation: Max must be greater than min for range
  - [ ] Toast notification on success
  - [ ] Expense appears in table immediately

- [ ] **Edit Expense**
  - [ ] Edit button opens modal with pre-filled data
  - [ ] Can update all fields
  - [ ] Changes reflected immediately in table
  - [ ] Toast notification on success

- [ ] **Delete Expense**
  - [ ] Delete button shows confirmation dialog
  - [ ] Can cancel deletion
  - [ ] Can confirm deletion
  - [ ] Expense removed from table
  - [ ] Toast notification on success

- [ ] **Search and Filter**
  - [ ] Search by name works (debounced)
  - [ ] Filter by category works
  - [ ] Filter by type (Recurring/Irregular) works
  - [ ] Combined search and filter works

### FR2: Multiple Salary Dates per Income Source
- [ ] **Add Income with Multiple Salary Dates**
  - [ ] Can add income source with name and amount
  - [ ] Can add multiple salary dates (useFieldArray)
  - [ ] Add date button works
  - [ ] Remove date button works (minimum 1 date required)
  - [ ] Date picker works for each date
  - [ ] Validation: At least one salary date required
  - [ ] Validation: Dates must be chronological
  - [ ] Toast notification on success

- [ ] **Edit Income**
  - [ ] Edit modal pre-fills with existing data
  - [ ] Salary dates display correctly
  - [ ] Can add/remove dates while editing
  - [ ] Can modify existing dates
  - [ ] Changes saved correctly
  - [ ] Toast notification on success

- [ ] **Delete Income**
  - [ ] Delete confirmation dialog appears
  - [ ] Income source removed after confirmation
  - [ ] Toast notification on success

- [ ] **Payment Schedule Display**
  - [ ] Past dates show "Paid" badge (gray)
  - [ ] Next date shows "Next" badge (green)
  - [ ] Future dates displayed
  - [ ] "View all" expands/collapses schedule
  - [ ] Total monthly income calculated correctly

### FR3: Proration Display
- [ ] **Proration Calculation**
  - [ ] Monthly frequency: amount stays same
  - [ ] Quarterly: amount ÷ 3
  - [ ] Semi-annual: amount ÷ 6
  - [ ] Annual: amount ÷ 12
  - [ ] Custom (6 months): amount ÷ 6
  - [ ] Prorated amount displayed on expenses page
  - [ ] Prorated amount used in dashboard calculations

- [ ] **Dashboard Projections**
  - [ ] Projection table shows monthly allocation
  - [ ] 6-month projection accurate
  - [ ] 12-month projection accurate
  - [ ] Timeframe toggle works (6/12 months)

### FR4: Salary-to-Expense Matching with Idle Days
- [ ] **Planner Timeline Display**
  - [ ] Timeline shows all salary events (green cards)
  - [ ] Timeline shows all expense events (white cards)
  - [ ] Expenses show "Linked to" salary with date and amount
  - [ ] "Days until due" displayed with countdown
  - [ ] "Idle days" displayed (days between salary and payment)
  - [ ] Idle days color-coded: green (≤14), yellow (>14)
  - [ ] Days until due highlighted red if <7 days
  - [ ] Tooltips explain each metric
  - [ ] Risk badges accurate (Optimal/Early/Late/At-Risk)

- [ ] **Salary Matching Algorithm**
  - [ ] Each expense linked to nearest prior salary date
  - [ ] Idle days calculated correctly (salary date to due date)
  - [ ] Edge case: no salary before due date handled

### FR5: Dashboard Summary Metrics
- [ ] **Metric Cards**
  - [ ] Total Monthly Income displays correctly
  - [ ] Total Required Allocation displays correctly
  - [ ] Net Savings Capacity calculated (Income - Allocation)
  - [ ] Net Savings green if positive, red if negative
  - [ ] At-Risk Bills count accurate
  - [ ] At-Risk Bills card warning variant if count > 0

- [ ] **Dashboard Charts**
  - [ ] Income vs Allocation bar chart renders
  - [ ] Chart shows correct data for selected timeframe
  - [ ] Category breakdown pie chart renders
  - [ ] Pie chart shows correct percentages
  - [ ] Chart tooltips display currency correctly

### FR6: 6-12 Month Projections
- [ ] **Projection Table**
  - [ ] Shows 6 months when 6-month selected
  - [ ] Shows 12 months when 12-month selected
  - [ ] Columns: Month, Income, Expenses, Net Cash Flow, Status
  - [ ] Status badges: Surplus (green), Deficit (red), Neutral (gray)
  - [ ] Trend icons: up (green), down (red), neutral (gray)
  - [ ] All calculations accurate

- [ ] **Allocation Chart**
  - [ ] Shows income bars (green)
  - [ ] Shows expense bars (black)
  - [ ] X-axis shows months
  - [ ] Y-axis shows currency amounts
  - [ ] Timeframe selector works (6/12 months)

- [ ] **Category Breakdown**
  - [ ] Pie chart shows category distribution
  - [ ] Percentages sum to 100%
  - [ ] Legend shows category names and amounts
  - [ ] Colors match category colors from settings

### FR7: Export Functionality
- [ ] **Dashboard Export**
  - [ ] Export button in dashboard header
  - [ ] Click downloads JSON file
  - [ ] Filename includes timestamp
  - [ ] File contains all data (expenses, income, settings)

- [ ] **Settings Export/Import**
  - [ ] Export Data button downloads JSON
  - [ ] Import Data button opens file picker
  - [ ] Valid JSON imports successfully
  - [ ] Invalid JSON shows error message
  - [ ] Toast notification on success/error
  - [ ] View Statistics shows data counts

---

## CRUD Operations Testing

### Recurring Expenses
- [ ] Create: New expense added to database and UI
- [ ] Read: All expenses load on page refresh
- [ ] Update: Changes persist to IndexedDB
- [ ] Delete: Expense removed from database and UI

### Irregular Expenses
- [ ] Create: New expense added to database and UI
- [ ] Read: All expenses load on page refresh
- [ ] Update: Changes persist to IndexedDB
- [ ] Delete: Expense removed from database and UI

### Income Sources
- [ ] Create: New income source with multiple dates added
- [ ] Read: All income sources load on page refresh
- [ ] Update: Changes including date modifications persist
- [ ] Delete: Income source removed from database and UI

### Categories
- [ ] Create: New category added with icon and color
- [ ] Read: Categories load in settings and dropdowns
- [ ] Update: Category changes reflect everywhere
- [ ] Delete: Category removed (confirm warning about expenses)

### Tags
- [ ] Create: New tag added with color
- [ ] Read: Tags available in expense/income forms
- [ ] Update: Tag changes reflect in all usages
- [ ] Delete: Tag removed from system

### Settings
- [ ] Update: Currency changes persist and update displays
- [ ] Update: Date format changes persist
- [ ] Update: Theme changes persist
- [ ] Update: Notification settings persist
- [ ] Read: Settings load correctly on app start

---

## UI/UX Testing

### Navigation
- [ ] Sidebar navigation works on all pages
- [ ] Active page highlighted in sidebar
- [ ] Sidebar icons visible
- [ ] Mobile hamburger menu works (<768px)
- [ ] All routes accessible: /, /dashboard, /expenses, /income, /planner, /settings

### Forms
- [ ] All input fields accept text
- [ ] Number inputs only accept numbers
- [ ] Date pickers show calendar
- [ ] Select dropdowns show options
- [ ] Checkboxes toggle on/off
- [ ] Form submit buttons work
- [ ] Cancel buttons close modals without saving
- [ ] Form validation messages appear below fields
- [ ] Required field indicators (*) visible

### Tables
- [ ] All columns display correctly
- [ ] Table rows aligned properly
- [ ] Actions column shows edit/delete buttons
- [ ] Hover states work on rows
- [ ] Empty state shows when no data
- [ ] Loading skeleton shows while loading

### Modals and Dialogs
- [ ] Modals open on button click
- [ ] Modal backdrop prevents interaction with page
- [ ] Modal close button works (X)
- [ ] Click outside modal closes it (Dialog)
- [ ] AlertDialog requires explicit action (no click outside)
- [ ] Escape key closes modals

### Toasts
- [ ] Success toasts appear (green)
- [ ] Error toasts appear (red)
- [ ] Info toasts appear (blue)
- [ ] Warning toasts appear (yellow)
- [ ] Toasts auto-dismiss after timeout
- [ ] Can manually close toasts
- [ ] Multiple toasts stack correctly

### Charts
- [ ] All charts render without errors
- [ ] Tooltips show on hover
- [ ] Chart colors consistent with design
- [ ] Charts responsive to container size
- [ ] Loading skeleton shows while chart loads (dynamic import)

### Loading States
- [ ] Page skeleton shows on initial load
- [ ] Card skeletons show for lazy-loaded components
- [ ] Loading spinners show during async operations
- [ ] No layout shift when content loads (CLS < 0.1)

---

## Responsive Design Testing

### Breakpoints
- [ ] **Mobile (<768px)**
  - [ ] Sidebar collapses to hamburger menu
  - [ ] Grid layouts stack vertically (1 column)
  - [ ] Cards full width
  - [ ] Tables scroll horizontally if needed
  - [ ] Buttons full width on small screens
  - [ ] Touch targets minimum 44x44px
  - [ ] Text readable without zoom

- [ ] **Tablet (768-1024px)**
  - [ ] Sidebar visible
  - [ ] Grid layouts show 2 columns (md:grid-cols-2)
  - [ ] Cards proper width
  - [ ] Charts render correctly
  - [ ] Forms comfortable to use

- [ ] **Desktop (>1024px)**
  - [ ] Full sidebar navigation
  - [ ] Grid layouts show 3-4 columns
  - [ ] Charts full size
  - [ ] All spacing optimal
  - [ ] No horizontal scroll

### Orientation
- [ ] Portrait mode works on mobile
- [ ] Landscape mode works on mobile
- [ ] Tablet portrait mode works
- [ ] Tablet landscape mode works

---

## Accessibility Testing

### Keyboard Navigation
- [ ] Tab key moves focus through interactive elements
- [ ] Shift+Tab moves focus backward
- [ ] Enter key activates buttons
- [ ] Enter key submits forms
- [ ] Escape key closes modals
- [ ] Arrow keys work in dropdowns and date pickers
- [ ] Focus visible on all interactive elements (blue outline)
- [ ] No keyboard traps

### Screen Reader Testing
- [ ] Page title announced
- [ ] Heading hierarchy announced correctly
- [ ] Form labels associated with inputs
- [ ] Button purposes clear (aria-labels on icon buttons)
- [ ] Error messages announced
- [ ] Success messages announced
- [ ] Loading states announced
- [ ] Modal focus announced

### Color and Contrast
- [ ] Text contrast ratio ≥4.5:1 (WCAG AA)
- [ ] Large text contrast ratio ≥3:1
- [ ] Icons contrast sufficient
- [ ] Status not communicated by color alone (text + color)
- [ ] Error states have text, not just red color
- [ ] Success states have text, not just green color

### ARIA Attributes
- [ ] aria-label on icon-only buttons
- [ ] aria-describedby on form fields with help text
- [ ] aria-required on required fields
- [ ] aria-invalid on fields with errors
- [ ] role="alert" on error messages
- [ ] role="status" on success messages
- [ ] role="progressbar" on loading indicators (if applicable)

---

## Browser Compatibility Testing

### Chrome (Latest)
- [ ] All features work
- [ ] IndexedDB works
- [ ] Charts render
- [ ] Forms submit
- [ ] No console errors

### Firefox (Latest)
- [ ] All features work
- [ ] IndexedDB works
- [ ] Charts render
- [ ] Forms submit
- [ ] No console errors

### Safari (Latest)
- [ ] All features work
- [ ] IndexedDB works
- [ ] Charts render
- [ ] Forms submit
- [ ] No console errors
- [ ] Date pickers work (Safari specific issues)

### Edge (Latest)
- [ ] All features work
- [ ] IndexedDB works
- [ ] Charts render
- [ ] Forms submit
- [ ] No console errors

---

## Error Handling Testing

### Form Validation
- [ ] Empty required fields show error
- [ ] Invalid email format shows error
- [ ] Negative numbers rejected for amounts
- [ ] Future dates allowed for due dates
- [ ] Min/max range validation works
- [ ] Chronological date validation works
- [ ] Custom validation messages clear

### Database Errors
- [ ] Failed add operation shows error toast
- [ ] Failed update operation shows error toast
- [ ] Failed delete operation shows error toast
- [ ] Failed read operation shows error message
- [ ] Database quota exceeded handled gracefully (if testable)

### Network Errors
- [ ] Offline mode detected (if applicable)
- [ ] Failed exports show error toast
- [ ] Failed imports show error toast

### Calculation Errors
- [ ] Division by zero handled (if applicable)
- [ ] Null/undefined data handled
- [ ] Invalid dates handled
- [ ] Missing data shows empty states

### Edge Cases
- [ ] Zero expenses: dashboard shows empty state
- [ ] Zero income: calculations handle gracefully
- [ ] Single expense: projections work
- [ ] Very large numbers: formatting works (e.g., $1,000,000)
- [ ] Very small numbers: formatting works (e.g., $0.01)
- [ ] Future dates far in future: timeline works
- [ ] Past dates: marked as paid correctly

---

## Performance Testing

### Load Time
- [ ] Initial page load <3 seconds
- [ ] Dashboard loads <2 seconds
- [ ] Page transitions instant (<200ms)
- [ ] Charts load <1 second (with dynamic import)

### Responsiveness
- [ ] Button clicks respond immediately
- [ ] Form inputs not laggy
- [ ] Table scrolling smooth
- [ ] Chart interactions smooth (hover tooltips)
- [ ] Modal open/close animations smooth

### Memory
- [ ] No memory leaks (check DevTools Memory tab)
- [ ] Switching pages doesn't increase memory excessively
- [ ] Charts cleanup properly when unmounted

### Database Performance
- [ ] Read operations <100ms
- [ ] Write operations <200ms
- [ ] Large datasets (100+ expenses) perform well
- [ ] Search/filter operations <300ms

### Build Performance
- [ ] Production build completes <30 seconds
- [ ] Build produces no warnings
- [ ] TypeScript compilation successful
- [ ] Bundle size reasonable

---

## Data Persistence Testing

### IndexedDB
- [ ] Data persists after page refresh
- [ ] Data persists after browser restart
- [ ] Data persists after closing/reopening tab
- [ ] Multiple tabs share same data (IndexedDB sync)

### Export/Import Round Trip
- [ ] Export all data to JSON
- [ ] Clear all data
- [ ] Import JSON file
- [ ] Verify all data restored correctly
- [ ] Expenses match original
- [ ] Income sources match original
- [ ] Settings match original
- [ ] Categories and tags match original

### Data Integrity
- [ ] No data loss after CRUD operations
- [ ] No data corruption after edits
- [ ] Relationships maintained (expense categories still valid)
- [ ] IDs unique and stable

---

## Test Results Summary

### Critical Issues (P0)
- [ ] None found / List issues here

### Major Issues (P1)
- [ ] None found / List issues here

### Minor Issues (P2)
- [ ] None found / List issues here

### Enhancement Suggestions
- [ ] None / List suggestions here

---

## Sign-off

**Tested by:** _________________
**Date:** _________________
**Build Version:** _________________
**Status:** ☐ Pass ☐ Fail ☐ Pass with Minor Issues

**Notes:**
_____________________________________________________
_____________________________________________________
_____________________________________________________

---

**Last Updated:** 2025-11-03
**Next Review:** After bug fixes (if any)
