import React, { useState, useEffect } from 'react';
import { analyticsApi } from '../api/analytics.api';
import { useAuth } from '../hooks/useAuth';
import SummaryCards from '../components/dashboard/SummaryCards';
import RecentTransactions from '../components/dashboard/RecentTransactions';
import CategoryPieChart from '../components/charts/CategoryPieChart';
import MonthlyBarChart from '../components/charts/MonthlyBarChart';
import BudgetProgressBar from '../components/budget/BudgetProgressBar';
import Loader from '../components/common/Loader';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import TransactionForm from '../components/transactions/TransactionForm';
import { transactionApi } from '../api/transaction.api';
import { Plus, ScanLine, WalletCards } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const [dashRes, trendsRes] = await Promise.all([
        analyticsApi.getDashboardData(),
        analyticsApi.getMonthlyTrends(6)
      ]);
      setData(dashRes.data);
      setTrends(trendsRes.data || []);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleCreateTransaction = async (formData) => {
    try {
      setSubmitting(true);
      await transactionApi.create(formData);
      setIsModalOpen(false);
      fetchDashboard();
    } catch (err) {
      alert(err.message || 'Failed to create transaction');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !data) {
    return <Loader message="Analyzing your financial metrics..." />;
  }

  const currency = user?.currency || 'USD';
  const summary = data?.summary || {};
  const comparison = data?.comparison || {};
  const budgets = data?.budgets || [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {user?.name}!</h1>
          <p className="page-subtitle">Here is your financial pulse for this month.</p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/scan-receipt">
            <Button variant="outline" icon={ScanLine}>
              Scan Receipt (AI)
            </Button>
          </Link>
          <Button variant="primary" icon={Plus} onClick={() => setIsModalOpen(true)}>
            Add Transaction
          </Button>
        </div>
      </div>

      {/* Top 4 Summary Cards */}
      <SummaryCards
        income={summary.income}
        expense={summary.expense}
        savings={summary.savings}
        savingsRate={summary.savingsRate}
        comparison={comparison}
        currency={currency}
      />

      {/* Charts Grid */}
      <div className="grid-cols-2" style={{ marginBottom: '1.75rem' }}>
        <div className="card">
          <h4 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>
            Cashflow Trends (Last 6 Months)
          </h4>
          <MonthlyBarChart data={trends} currency={currency} />
        </div>

        <div className="card">
          <h4 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>
            Monthly Spending by Category
          </h4>
          <CategoryPieChart data={data?.categoryBreakdown || []} currency={currency} />
        </div>
      </div>

      {/* Budgets & Recent Transactions */}
      <div className="grid-cols-2" style={{ marginBottom: '1.75rem' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h4 style={{ fontSize: '1.125rem', fontWeight: 600 }}>Active Budgets</h4>
            <Link to="/budgets" style={{ fontSize: '0.8125rem', color: 'var(--primary)', fontWeight: 600 }}>
              Manage Budgets
            </Link>
          </div>

          {budgets.length === 0 ? (
            <div className="card" style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              No budgets established yet. Create one to protect against overspending!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {budgets.slice(0, 3).map((b) => (
                <BudgetProgressBar
                  key={b.id}
                  categoryName={b.category?.name || 'Overall Budget'}
                  spent={b.spent}
                  amount={b.amount}
                  percentage={b.percentage}
                  status={b.status}
                  currency={currency}
                />
              ))}
            </div>
          )}
        </div>

        <RecentTransactions
          transactions={data?.recentTransactions || []}
          currency={currency}
        />
      </div>

      {/* Add Transaction Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record New Transaction"
      >
        <TransactionForm
          onSubmit={handleCreateTransaction}
          onCancel={() => setIsModalOpen(false)}
          isLoading={submitting}
        />
      </Modal>
    </div>
  );
}
