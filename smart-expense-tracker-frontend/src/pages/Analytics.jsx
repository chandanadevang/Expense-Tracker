import React, { useState, useEffect } from 'react';
import { analyticsApi } from '../api/analytics.api';
import { useAuth } from '../hooks/useAuth';
import MonthlyBarChart from '../components/charts/MonthlyBarChart';
import CategoryPieChart from '../components/charts/CategoryPieChart';
import TrendLineChart from '../components/charts/TrendLineChart';
import RecommendationCard from '../components/analytics/RecommendationCard';
import Loader from '../components/common/Loader';
import Button from '../components/common/Button';
import { Sparkles, RefreshCw } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';

export default function Analytics() {
  const { user } = useAuth();
  const [trends, setTrends] = useState([]);
  const [dailyTrends, setDailyTrends] = useState([]);
  const [categories, setCategories] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [recSummary, setRecSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingAi, setLoadingAi] = useState(false);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const [trendRes, dailyRes, catRes] = await Promise.all([
        analyticsApi.getMonthlyTrends(6),
        analyticsApi.getDailyTrends(),
        analyticsApi.getCategoryBreakdown()
      ]);

      setTrends(trendRes.data || []);
      setDailyTrends(dailyRes.data || []);
      setCategories(catRes.data || []);
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAiRecommendations = async () => {
    try {
      setLoadingAi(true);
      const res = await analyticsApi.getRecommendations();
      setRecommendations(res.data?.recommendations || []);
      setRecSummary(res.data?.summary || null);
    } catch (err) {
      console.error('Failed to fetch recommendations:', err);
    } finally {
      setLoadingAi(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
    fetchAiRecommendations();
  }, []);

  const currency = user?.currency || 'USD';

  if (loading) {
    return <Loader message="Compiling spending trends and aggregations..." />;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics & AI Insights</h1>
          <p className="page-subtitle">Deep dive into your cashflow trends, category distributions, and AI coaching</p>
        </div>

        <Button
          variant="outline"
          icon={RefreshCw}
          isLoading={loadingAi}
          onClick={fetchAiRecommendations}
        >
          Refresh AI Insights
        </Button>
      </div>

      {/* AI Recommendations Section */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <Sparkles size={20} color="var(--primary)" />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Claude Financial Recommendations</h3>
        </div>

        {loadingAi ? (
          <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
            <Loader message="Claude is analyzing your spending patterns and generating personalized tips..." />
          </div>
        ) : recommendations.length === 0 ? (
          <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            Record more transactions to enable customized AI coaching insights.
          </div>
        ) : (
          <div className="grid-cols-2">
            {recommendations.map((rec, idx) => (
              <RecommendationCard key={idx} recommendation={rec} />
            ))}
          </div>
        )}
      </div>

      {/* Charts Grid */}
      <div className="grid-cols-2" style={{ marginBottom: '1.75rem' }}>
        <div className="card">
          <h4 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>
            Income vs Expense (6 Months)
          </h4>
          <MonthlyBarChart data={trends} currency={currency} />
        </div>

        <div className="card">
          <h4 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>
            Category Spending Distribution
          </h4>
          <CategoryPieChart data={categories} currency={currency} />
        </div>
      </div>

      {/* Daily Spending Velocity Chart */}
      <div className="card" style={{ marginBottom: '1.75rem' }}>
        <h4 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>
          Daily Spending Velocity (This Month)
        </h4>
        <TrendLineChart data={dailyTrends} currency={currency} />
      </div>

      {/* Category Breakdown Table */}
      <div className="card" style={{ padding: 0 }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)' }}>
          <h4 style={{ fontSize: '1.125rem', fontWeight: 600 }}>Category Spend Details</h4>
        </div>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Total Spent</th>
                <th>Share (%)</th>
                <th>Transactions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.categoryId}>
                  <td style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        backgroundColor: c.color || '#64748b'
                      }}
                    />
                    <span style={{ fontWeight: 600 }}>{c.categoryName}</span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{formatCurrency(c.totalAmount, currency)}</td>
                  <td>
                    <span className="badge badge-neutral">{c.percentage}%</span>
                  </td>
                  <td>{c.count} transactions</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
