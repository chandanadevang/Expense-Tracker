# Smart Expense Tracker - Frontend

Modern, responsive React + Vite single-page application for the **Smart Expense Tracker**, integrated with Anthropic Claude Vision for receipt OCR, financial analytics, interactive Recharts visualizations, and budget alerts.

---

## 🎨 Features & Modules

- **Authentication & Security**: JWT-based authentication flow (Login, Register, Profile) with auto-redirect interceptor.
- **Unified Financial Dashboard**: High-level KPI summary cards, cashflow trends, live budget progress meters, and recent transactions.
- **Transactions Management**: Full CRUD operations with multi-field filtering (debounced text search, category, type, date range), sorting, and pagination.
- **Smart Auto-Categorization**: Client-side assistant that calls Claude/keyword service to auto-suggest categories during transaction creation.
- **AI Receipt Scanner**: Dual-mode upload (file dropzone + device camera capture) with Claude Vision extraction review and one-click transaction conversion.
- **Dynamic Budgets**: Interactive visual progress bars with reactive alert color transitions at 80% and 100% thresholds.
- **Visual Analytics & AI Coaching**:
  - Income vs Expense monthly comparison (Bar chart)
  - Category breakdown (Donut/Pie chart)
  - Daily spending velocity (Line chart)
  - Claude AI coaching recommendation cards with estimated savings and actionable steps
- **Recurring Subscriptions Engine**: Periodic billing manager with statistical candidate auto-detection.
- **Real-Time In-App Notifications**: Notification bell counter with quick dropdown and dedicated notification management page.
- **Statements & Export**: Custom date range financial reports and one-click CSV export.

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
cd smart-expense-tracker-frontend
npm install
```

### 2. Configure Environment
Check `.env` to verify your backend API URL:
```env
VITE_API_URL=http://localhost:5000/api/v1
```

### 3. Start Development Server
```bash
npm run dev
```

App runs at `http://localhost:5173`.

### 4. Build for Production
```bash
npm run build
npm run preview
```
