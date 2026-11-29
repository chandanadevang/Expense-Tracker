const dotenv = require('dotenv');
const path = require('path');

// Load .env from the backend root directory (two levels up from src/config)
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  DATABASE_URL: process.env.DATABASE_URL,
  JWT_SECRET: process.env.JWT_SECRET || 'dev-secret-key-please-change-in-env',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  GROQ_API_KEY: process.env.GROQ_API_KEY || '',
  GROQ_MODEL: process.env.GROQ_MODEL || 'qwen/qwen3.6-27b',
  ANTHROPIC_MODEL: process.env.GROQ_MODEL || process.env.ANTHROPIC_MODEL || 'qwen/qwen3.6-27b',
  MAX_FILE_SIZE_MB: parseInt(process.env.MAX_FILE_SIZE_MB || '10', 10),
  UPLOAD_DIR: process.env.UPLOAD_DIR || 'uploads',
  SMTP_HOST: process.env.SMTP_HOST || '',
  SMTP_PORT: parseInt(process.env.SMTP_PORT || '587', 10),
  SMTP_USER: process.env.SMTP_USER || '',
  SMTP_PASS: process.env.SMTP_PASS || '',
  EMAIL_FROM: process.env.EMAIL_FROM || 'Smart Expense Tracker <no-reply@expensetracker.com>'
};

if (!env.DATABASE_URL) {
  console.error('❌ DATABASE_URL is not set! Check your .env file.');
  process.exit(1);
}

module.exports = env;
