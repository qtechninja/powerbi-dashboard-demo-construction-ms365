# MVP Plan: PowerBI Dashboard Demo — Construction & MS365

## Description
Interactive data dashboard mimicking Power BI visuals with sample Procore construction project data and Microsoft 365 metrics, demonstrating our reporting and visualization capabilities.

## Tech Stack
- **frontend**: React + Vite + Tailwind CSS + Recharts
- **backend**: Node.js + Express
- **database**: SQLite (better-sqlite3)
- **testing**: Playwright

## Features
1. KPI Cards — live summary tiles for budget spent, active projects, tasks overdue, and RFIs open (mirrors Procore data model)
2. Budget vs Actuals Chart — bar chart comparing planned vs actual spend per project with drill-down by cost code
3. Project Status Timeline — Gantt-style progress tracker across multiple construction projects with completion %
4. Data Table with Filters — sortable, filterable grid of project entries (date, contractor, status, cost) matching a Procore export schema
5. Report Export — one-click CSV/PDF snapshot of current dashboard view, demonstrating report delivery workflow

## Pages
- Dashboard
- Projects
- Financial Analysis

## API Endpoints
- GET /api/kpis
- GET /api/projects
- GET /api/projects/:id/costs
- GET /api/budget-actuals
- GET /api/reports/export

## Data Models
### Project
Fields: id, name, status, startDate, endDate, budgetTotal, spentToDate, completionPct, createdAt

### CostEntry
Fields: id, projectId, costCode, description, budgeted, actual, variance, date

### KpiSnapshot
Fields: id, label, value, unit, trend, recordedAt
