import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ReceiptUploader from '../components/receipts/ReceiptUploader';
import ReceiptReviewForm from '../components/receipts/ReceiptReviewForm';
import { receiptApi } from '../api/receipt.api';
import { transactionApi } from '../api/transaction.api';
import { Sparkles, CheckCircle2 } from 'lucide-react';

export default function ScanReceipt() {
  const [loading, setLoading] = useState(false);
  const [extractedData, setExtractedData] = useState(null);
  const [receiptRecord, setReceiptRecord] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [error, setError] = useState('');

  const navigate = useNavigate();

  const handleFileSelected = async (file) => {
    setLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      const formData = new FormData();
      formData.append('receipt', file);
      formData.append('autoCreateTransaction', 'false');

      const res = await receiptApi.upload(formData);
      setExtractedData(res.data.extractedData);
      setReceiptRecord(res.data.receipt);
    } catch (err) {
      setError(err.message || 'Failed to scan receipt. Please try another image.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTransaction = async (transactionData) => {
    setLoading(true);
    setError('');

    try {
      await transactionApi.create({
        ...transactionData,
        receiptId: receiptRecord?.id
      });
      setSuccessMessage('Receipt logged and transaction created successfully!');
      setTimeout(() => {
        navigate('/transactions');
      }, 1500);
    } catch (err) {
      setError(err.message || 'Failed to save transaction');
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <h1 className="page-title">Scan Receipt</h1>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                backgroundColor: 'var(--primary-light)',
                color: 'var(--primary)',
                padding: '0.2rem 0.6rem',
                borderRadius: '9999px',
                fontSize: '0.75rem',
                fontWeight: 600
              }}
            >
              <Sparkles size={12} /> Powered by Claude AI
            </span>
          </div>
          <p className="page-subtitle">
            Upload an invoice or receipt image to automatically extract items, merchant, and total amount
          </p>
        </div>
      </div>

      {successMessage && (
        <div
          style={{
            maxWidth: 640,
            margin: '0 auto 1.5rem',
            backgroundColor: 'var(--success-light)',
            color: 'var(--success)',
            padding: '1rem',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontWeight: 500
          }}
        >
          <CheckCircle2 size={18} />
          {successMessage}
        </div>
      )}

      {error && (
        <div
          style={{
            maxWidth: 640,
            margin: '0 auto 1.5rem',
            backgroundColor: 'var(--danger-light)',
            color: 'var(--danger)',
            padding: '1rem',
            borderRadius: 'var(--radius-sm)',
            fontWeight: 500
          }}
        >
          {error}
        </div>
      )}

      {!extractedData ? (
        <ReceiptUploader onFileSelected={handleFileSelected} isLoading={loading} />
      ) : (
        <ReceiptReviewForm
          extractedData={extractedData}
          onSaveAsTransaction={handleSaveTransaction}
          onCancel={() => setExtractedData(null)}
          isLoading={loading}
        />
      )}
    </div>
  );
}
