import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';
import { authApi } from '../api/auth.api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authApi.forgotPassword(email);
      setMessage('If an account with that email exists, a reset link has been sent.');
    } catch (err) {
      setError(err.message || 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--bg-main)',
        padding: '1.5rem',
      }}
    >
      <div className="card" style={{ width: '100%', maxWidth: 420, padding: '2.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, textAlign: 'center' }}>Forgot Password</h2>
        <p style={{ color: 'var(--text-muted)', textAlign: 'center' }}>
          Enter your email to receive a password reset link.
        </p>
        {error && (
          <div style={{ color: 'var(--danger)', marginBottom: '1rem' }}>{error}</div>
        )}
        {message && (
          <div style={{ color: 'var(--success)', marginBottom: '1rem' }}>{message}</div>
        )}
        <form onSubmit={handleSubmit}>
          <label className="form-label">Email</label>
          <input
            type="email"
            required
            className="form-input"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ marginBottom: '1rem' }}
          />
          <Button
            type="submit"
            variant="primary"
            style={{ width: '100%' }}
            isLoading={loading}
          >
            Send Reset Link
          </Button>
        </form>
        <div style={{ marginTop: '1rem', textAlign: 'center' }}>
          <Link to="/login" style={{ color: 'var(--primary)' }}>
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
