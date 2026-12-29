# BranchOps — Multi-Branch Sales & Inventory Dashboard

A high-performance operations dashboard built with **React**, **TypeScript**, **Tailwind CSS**, and **Axios** for monitoring multi-branch revenue, inventory health, inter-branch stock transfers, and high-volume sales ledgers.

## Problem Statement
Retail and distribution businesses operating multiple branches commonly face three operational bottlenecks:
1. **Siloed Branch Reporting:** Managers inspect separate branch sheets instead of viewing unified KPIs and target attainment in real time.
2. **Reactive Stockouts:** Low or depleted SKUs are discovered too late even when surplus stock exists in sibling branches.
3. **UI Lag on Large Ledgers:** Rendering and filtering thousands of invoice records without debouncing or pagination degrades browser responsiveness.

## Solution
- **Centralized Scope Filtering:** Instant switching between `All Branches` and individual branches with automatic recalculation of KPIs and target attainment.
- **Proactive Inventory Monitor & Stock Transfers:** Real-time stock classification (`healthy`, `low`, `critical`, `out_of_stock`) paired with an inline stock transfer workflow backed by service-layer validation.
- **Performance-First Data Handling:** Deterministic 2,500-invoice dataset, debounced search (`useDebounce`), paginated ledger rendering (25 rows/page), and lightweight CSS transitions.
- **Multi-Currency & Theme Support:** Live `EGP` / `USD` conversion (using a configurable illustrative rate in `src/utils/formatters.ts`), Dark/Light theme persistence, and filtered CSV exports.

## Project Structure
```text
src/
├── api/
│   ├── axiosInstance.ts       # Centralized Axios client & normalized error interceptor
│   └── operationsService.ts   # Data service layer (Mock / REST API toggleable)
├── components/
│   ├── BranchSelector.tsx     # Branch filter pills & target attainment indicators
│   ├── InventorySection.tsx   # Stock table, status filters, inline transfer, CSV export
│   ├── KpiCards.tsx           # Revenue, transactions, AOV, and stock alert cards
│   └── SalesLedgerSection.tsx # Debounced search, payment filter, paginated ledger, CSV export
├── data/
│   └── mockOperations.ts      # Deterministic multi-branch inventory & 2,500-sale generator
├── hooks/
│   └── useDebounce.ts         # Search input debounce hook
├── pages/
│   └── DashboardPage.tsx      # Main dashboard view & async state orchestration
├── types/
│   └── operations.types.ts    # Strict TypeScript domain contracts
└── utils/
    └── formatters.ts          # Currency conversion, number/date formatting, CSV generator