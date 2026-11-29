# Smart Expense Tracker Backend

A robust, enterprise-grade Node.js/Express backend for a Smart Expense Tracker powered by **Prisma ORM**, **PostgreSQL**, and **Anthropic Claude 3.5 AI** for receipt OCR and intelligent financial recommendations.

---

## 🏗️ Architecture & Features

- **Layered Architecture**: Strictly follows Controller -> Service -> Repository pattern.
- **Prisma ORM Singleton**: Centralized database access with connection management and auto-migrations.
- **Claude AI Vision OCR**: Automated extraction of merchant, date, total, tax, items, and suggested category from uploaded receipts (JPEG, PNG, WEBP, PDF).
- **Intelligent Categorization**: Hybrid categorization engine (rule-based keyword map + Claude AI classification fallback).
- **Advanced Financial Analytics**: PostgreSQL `date_trunc` aggregations for daily and monthly trends, cashflow, and category breakdowns.
- **Budget Tracking & Alert System**: Live budget consumption checks with warning thresholds (80%) and automatic user notifications.
- **Budget Limit Email Alerts**: Automated asynchronous email warnings via Nodemailer when spending reaches 80% (warning) or 100% (limit exceeded) of monthly budget, with spam prevention.
- **Recurring Expense Engine**: Automatic detection of recurring subscriptions and automated bill tracking.
- **Scheduled Background Jobs**: `node-cron` workers for daily recurring bill processing and budget breach detection.
- **Comprehensive Reporting**: Financial summaries and CSV exports.

---

## 📁 Directory Structure

```text
smart-expense-tracker-backend/
├── package.json
├── .env                          # DATABASE_URL, JWT_SECRET, GROQ_API_KEY
├── .env.example
├── server.js                     # Server entrypoint & graceful shutdown
├── prisma/
│   ├── schema.prisma             # PostgreSQL schema & relations
│   ├── seed.js                   # Default categories & keyword seed
│   └── migrations/               # Prisma migrations directory
└── src/
    ├── app.js                    # Express app configuration & middleware
    ├── config/
    │   ├── prisma.js             # Prisma Client singleton
    │   ├── env.js                # Environment variable validation
    │   └── anthropic.js          # Anthropic SDK client setup
    ├── routes/
    │   ├── auth.routes.js        # Authentication & profile routes
    │   ├── transaction.routes.js # Transaction CRUD & filtering
    │   ├── receipt.routes.js     # Receipt uploads & Claude OCR
    │   ├── category.routes.js    # Category management & suggestions
    │   ├── budget.routes.js      # Budget limits & status tracking
    │   ├── dashboard.routes.js   # Unified dashboard summary
    │   ├── analytics.routes.js   # Trends & AI recommendations
    │   ├── recurring.routes.js   # Recurring subscriptions
    │   ├── notification.routes.js# User notifications & alerts
    │   └── report.routes.js      # Financial reports & CSV exports
    ├── controllers/              # Request handlers (1 per route)
    ├── services/                 # Business logic, OCR, AI & aggregations
    ├── repositories/             # Database access layer (Prisma & raw SQL)
    ├── middleware/               # Auth, upload, validation, error handler
    ├── jobs/                     # Scheduled cron jobs
    ├── prompts/                  # Anthropic Claude system & user prompts
    ├── utils/                    # ApiResponse, logger, date helpers
    ├── constants/                # Categories & keyword dictionaries
    └── uploads/                  # Uploaded receipt files storage
```

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
cd smart-expense-tracker-backend
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your details:
```bash
cp .env.example .env
```

Ensure `DATABASE_URL` points to your PostgreSQL database, provide your `GROQ_API_KEY`, and set up SMTP configuration for email alerts:
```env
PORT=5000
DATABASE_URL="postgresql://postgres:password@localhost:5432/expense_tracker?schema=public"
JWT_SECRET="your-secure-secret-key"
GROQ_API_KEY="gsk_..."

# SMTP Email Alerts Configuration
SMTP_HOST="smtp.example.com"
SMTP_PORT=587
SMTP_USER="user@example.com"
SMTP_PASS="your-smtp-password"
EMAIL_FROM="Smart Expense Tracker <no-reply@expensetracker.com>"
```

### 3. Run Prisma Migrations and Seed Database
```bash
# Generate Prisma Client
npm run prisma:generate

# Apply migrations
npm run prisma:migrate

# Seed default categories and keyword maps
npm run prisma:seed
```

### 4. Start the Application
```bash
# Development mode with nodemon
npm run dev

# Production mode
npm start
```

---

## 📡 API Endpoints Overview

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Health check endpoint |
| `POST` | `/api/v1/auth/register` | Register new user account |
| `POST` | `/api/v1/auth/login` | Login and obtain JWT token |
| `GET` | `/api/v1/auth/me` | Get current user profile |
| `GET` | `/api/v1/dashboard` | Unified dashboard data & summaries |
| `GET` | `/api/v1/transactions` | Query transactions (filters, pagination, sort) |
| `POST` | `/api/v1/transactions` | Create transaction (auto-categorized) |
| `POST` | `/api/v1/receipts/upload` | Upload receipt image/PDF for Claude OCR |
| `GET` | `/api/budget` | Get user monthly budget limit, amount spent, and percentage used |
| `POST/PUT` | `/api/budget` | Set or update monthly budget limit and alert threshold |
| `GET` | `/api/v1/budgets` | List budgets with real-time spend progress |
| `POST` | `/api/v1/budgets` | Set category or overall spending budget |
| `GET` | `/api/v1/analytics/monthly-trends` | Monthly income vs expense trends |
| `GET` | `/api/v1/analytics/categories` | Category spending breakdown & percentages |
| `GET` | `/api/v1/analytics/recommendations` | Claude AI personalized financial tips |
| `GET` | `/api/v1/recurring` | Manage recurring subscriptions & bills |
| `GET` | `/api/v1/recurring/detect` | AI/statistical detection of recurring expenses |
| `GET` | `/api/v1/reports/summary` | Summary report for period |
| `GET` | `/api/v1/reports/export-csv` | Download transactions as CSV file |
