import React, { useState } from 'react';
import Button from '../common/Button';
import { Sparkles, Check, ArrowLeft } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';

export default function ReceiptReviewForm({
  extractedData,
  onSaveAsTransaction,
  onCancel,
  isLoading = false
}) {
  const [form, setForm] = useState({
    merchant: extractedData.merchant || '',
    date: extractedData.date || new Date().toISOString().split('T')[0],
    total: extractedData.total || 0,
    tax: extractedData.tax || 0,
    suggestedCategory: extractedData.suggestedCategory || 'Other Expense',
    paymentMethod: extractedData.paymentMethod || 'CREDIT_CARD',
    notes: extractedData.notes || ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleConfirm = (e) => {
    e.preventDefault();
    onSaveAsTransaction({
      description: `Receipt: ${form.merchant}`,
      merchant: form.merchant,
      amount: parseFloat(form.total),
      date: form.date,
      paymentMethod: form.paymentMethod,
      type: 'EXPENSE',
      notes: `${form.notes ? form.notes + ' | ' : ''}AI Confidence: ${Math.round((extractedData.confidenceScore || 0.9) * 100)}%`
    });
  };

  return (
    <div className="card" style={{ maxWidth: 640, margin: '0 auto' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          color: 'var(--primary)',
          backgroundColor: 'var(--primary-light)',
          padding: '0.75rem 1rem',
          borderRadius: 'var(--radius-sm)',
          marginBottom: '1.5rem',
          fontSize: '0.875rem'
        }}
      >
        <Sparkles size={18} />
        <span>
          <strong>Claude AI Extraction Complete</strong> (Confidence:{' '}
          {Math.round((extractedData.confidenceScore || 0.9) * 100)}%)
        </span>
      </div>

      <form onSubmit={handleConfirm}>
        <div className="grid-cols-2">
          <div className="form-group">
            <label className="form-label">Merchant / Vendor</label>
            <input
              type="text"
              name="merchant"
              required
              className="form-input"
              value={form.merchant}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Date</label>
            <input
              type="date"
              name="date"
              required
              className="form-input"
              value={form.date}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="grid-cols-2">
          <div className="form-group">
            <label className="form-label">Total Amount ($)</label>
            <input
              type="number"
              step="0.01"
              name="total"
              required
              className="form-input"
              value={form.total}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Tax Amount ($)</label>
            <input
              type="number"
              step="0.01"
              name="tax"
              className="form-input"
              value={form.tax}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="grid-cols-2">
          <div className="form-group">
            <label className="form-label">Suggested Category</label>
            <input
              type="text"
              name="suggestedCategory"
              className="form-input"
              value={form.suggestedCategory}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Payment Method</label>
            <input
              type="text"
              name="paymentMethod"
              className="form-input"
              value={form.paymentMethod}
              onChange={handleChange}
            />
          </div>
        </div>

        {extractedData.items && extractedData.items.length > 0 && (
          <div style={{ marginBottom: '1.25rem' }}>
            <label className="form-label">Extracted Items ({extractedData.items.length})</label>
            <div
              style={{
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.75rem',
                maxHeight: 160,
                overflowY: 'auto'
              }}
            >
              {extractedData.items.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.8125rem',
                    padding: '0.4rem 0',
                    borderBottom: '1px solid var(--border)'
                  }}
                >
                  <span>
                    {item.quantity ? `${item.quantity}x ` : ''}
                    {item.description}
                  </span>
                  <span style={{ fontWeight: 600 }}>
                    {formatCurrency(item.totalPrice || item.unitPrice || 0)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.5rem' }}>
          <Button variant="outline" onClick={onCancel} type="button" icon={ArrowLeft}>
            Scan Another
          </Button>
          <Button variant="primary" type="submit" isLoading={isLoading} icon={Check}>
            Save as Transaction
          </Button>
        </div>
      </form>
    </div>
  );
}
