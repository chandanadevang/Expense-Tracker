import React, { useState, useEffect } from 'react';
import { reportApi } from '../api/report.api';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import { FileText, Download, Calendar, DollarSign, Store } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';

export default function Reports() {
  const { user } = useAuth();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: ''
  });

  const fetchReport = async () => {
    try {
      setLoading(true);
      const res = await reportApi.getSummary(dateRange);
      setReport(res.data);
    } catch (err) {
      console.error('Failed to load report:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const handleExportCsv = async () => {
    try {
      setExporting(true);
      await reportApi.exportCsv(dateRange);
    } catch (err) {
      alert(err.message || 'Failed to export CSV');
    } finally {
      setExporting(false);
    }
  };

  const currency = user?.currency || 'USD';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Financial Reports</h1>
          <p className="page-subtitle">Generate statements, view merchant rollups, and export spreadsheets</p>
        </div>

        <Button variant="primary" icon={Download} isLoading={exporting} onClick={handleExportCsv}>
          Export CSV Spreadsheet
        </Button>
      </div>

      {/* Date Filter Bar */}
      <div className="card" style={{ padding: '1rem', marginBottom: '1.75rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Calendar size={18} color="var(--text-muted)" />
          <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>Timeframe:</span>
        </div>

        <input
          type="date"
          className="form-input"
          style={{ width: 'auto' }}
          value={dateRange.startDate}
          onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
          placeholder="Start date"
        />

        <input
          type="date"
          className="form-input"
          style={{ width: 'auto' }}
          value={dateRange.endDate}
          onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
          placeholder="End date"
        />

        <Button variant="secondary" size="sm" onClick={fetchReport}>
          Generate Statement
        </Button>
      </div>

      {loading ? (
        <Loader message="Compiling financial report..." />
      ) : !report ? (
        <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          No report generated
        </div>
      ) : (
        <>
          {/* Summary KPI row */}
          <div className="grid-cols-4" style={{ marginBottom: '1.75rem' }}>
            <div className="card">
              <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Period Income</span>
              <div style={{ fontSize: '1.35rem', fontWeight: 700, marginTop: '0.25rem', color: 'var(--success)' }}>
                +{formatCurrency(report.summary.income, currency)}
              </div>
            </div>

            <div className="card">
              <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Period Expenses</span>
              <div style={{ fontSize: '1.35rem', fontWeight: 700, marginTop: '0.25rem', color: 'var(--danger)' }}>
                -{formatCurrency(report.summary.expense, currency)}
              </div>
            </div>

            <div className="card">
              <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Net Savings</span>
              <div style={{ fontSize: '1.35rem', fontWeight: 700, marginTop: '0.25rem' }}>
                {formatCurrency(report.summary.savings, currency)}
              </div>
            </div>

            <div className="card">
              <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Total Entries</span>
              <div style={{ fontSize: '1.35rem', fontWeight: 700, marginTop: '0.25rem' }}>
                {report.transactionsCount} records
              </div>
            </div>
          </div>

          {/* Top Merchants Table */}
          <div className="card" style={{ padding: 0 }}>
            <div
              style={{
                padding: '1.25rem 1.5rem',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              <Store size={18} color="var(--primary)" />
              <h4 style={{ fontSize: '1.125rem', fontWeight: 600 }}>Top Spending Merchants</h4>
            </div>

            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Merchant</th>
                    <th>Total Spend</th>
                    <th>Transactions</th>
                  </tr>
                </thead>
                <tbody>
                  {report.topMerchants.length === 0 ? (
                    <tr>
                      <td colSpan={3} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        No merchant spending records in this period
                      </td>
                    </tr>
                  ) : (
                    report.topMerchants.map((m, idx) => (
                      <tr key={idx}>
                        <td style={{ fontWeight: 600 }}>{m.merchant}</td>
                        <td style={{ fontWeight: 700, color: 'var(--danger)' }}>
                          {formatCurrency(m.totalAmount, currency)}
                        </td>
                        <td>{m.count} visits</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
