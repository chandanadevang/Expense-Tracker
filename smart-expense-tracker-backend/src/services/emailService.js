const nodemailer = require('nodemailer');
const env = require('../config/env');
const logger = require('../utils/logger');

class EmailService {
  constructor() {
    this.transporter = null;
    this.initTransporter();
  }

  /**
   * Initialize Nodemailer transporter if SMTP settings are configured
   */
  initTransporter() {
    if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
      logger.warn('SMTP is not fully configured. Email alerts will be skipped until SMTP settings are provided in .env');
      this.transporter = null;
      return;
    }

    try {
      this.transporter = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_PORT === 465,
        auth: {
          user: env.SMTP_USER,
          pass: env.SMTP_PASS
        }
      });
      logger.info(`✅ Email transporter initialized for host: ${env.SMTP_HOST}:${env.SMTP_PORT}`);
    } catch (error) {
      logger.error('Failed to initialize nodemailer transporter:', error.message);
      this.transporter = null;
    }
  }

  /**
   * Build clean HTML template for budget alerts
   */
  generateBudgetAlertHtml({
    userName = 'User',
    type = 'WARNING', // 'WARNING' or 'EXCEEDED'
    monthlyLimit,
    amountSpent,
    percentageUsed,
    remainingAmount,
    currency = 'USD'
  }) {
    const isExceeded = type === 'EXCEEDED' || percentageUsed >= 100;
    const themeColor = isExceeded ? '#dc2626' : '#d97706';
    const bgBadge = isExceeded ? '#fee2e2' : '#fef3c7';
    const titleText = isExceeded ? 'Monthly Budget Limit Exceeded!' : 'Monthly Budget Warning (80% Reached)';
    const statusSubtitle = isExceeded
      ? 'Your spending has reached or exceeded your designated monthly budget limit.'
      : 'You have reached or crossed your monthly budget alert threshold.';
    const progressWidth = Math.min(percentageUsed, 100);

    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${titleText}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      background-color: #f3f4f6;
      margin: 0;
      padding: 0;
      color: #1f2937;
    }
    .container {
      max-width: 600px;
      margin: 30px auto;
      background-color: #ffffff;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    }
    .header {
      background-color: ${themeColor};
      color: #ffffff;
      padding: 28px 24px;
      text-align: center;
    }
    .header h1 {
      margin: 0;
      font-size: 24px;
      font-weight: 700;
    }
    .content {
      padding: 28px 24px;
    }
    .greeting {
      font-size: 16px;
      margin-bottom: 16px;
      color: #374151;
    }
    .subtitle {
      font-size: 14px;
      color: #6b7280;
      margin-bottom: 24px;
      line-height: 1.5;
    }
    .progress-box {
      margin-bottom: 24px;
    }
    .progress-header {
      display: flex;
      justify-content: space-between;
      font-size: 13px;
      font-weight: 600;
      color: #4b5563;
      margin-bottom: 6px;
    }
    .progress-bar-bg {
      background-color: #e5e7eb;
      height: 12px;
      border-radius: 6px;
      overflow: hidden;
    }
    .progress-bar-fill {
      background-color: ${themeColor};
      height: 100%;
      width: ${progressWidth}%;
      border-radius: 6px;
    }
    .stats-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 24px;
      background-color: #f9fafb;
      border-radius: 8px;
      overflow: hidden;
    }
    .stats-table tr {
      border-bottom: 1px solid #e5e7eb;
    }
    .stats-table tr:last-child {
      border-bottom: none;
    }
    .stats-table td {
      padding: 14px 16px;
      font-size: 14px;
    }
    .stats-table .label {
      color: #6b7280;
      font-weight: 500;
    }
    .stats-table .value {
      text-align: right;
      font-weight: 700;
      color: #111827;
    }
    .badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 9999px;
      font-size: 12px;
      font-weight: 600;
      background-color: ${bgBadge};
      color: ${themeColor};
    }
    .footer {
      background-color: #f9fafb;
      padding: 18px 24px;
      text-align: center;
      font-size: 12px;
      color: #9ca3af;
      border-top: 1px solid #e5e7eb;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${titleText}</h1>
    </div>
    <div class="content">
      <p class="greeting">Hello <strong>${userName}</strong>,</p>
      <p class="subtitle">${statusSubtitle}</p>

      <div class="progress-box">
        <div class="progress-header">
          <span>Budget Usage</span>
          <span>${percentageUsed.toFixed(1)}%</span>
        </div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill"></div>
        </div>
      </div>

      <table class="stats-table">
        <tr>
          <td class="label">Monthly Budget Limit</td>
          <td class="value">${currency} ${Number(monthlyLimit).toFixed(2)}</td>
        </tr>
        <tr>
          <td class="label">Total Spent This Month</td>
          <td class="value">${currency} ${Number(amountSpent).toFixed(2)}</td>
        </tr>
        <tr>
          <td class="label">Percentage Used</td>
          <td class="value"><span class="badge">${percentageUsed.toFixed(1)}%</span></td>
        </tr>
        <tr>
          <td class="label">Remaining Amount</td>
          <td class="value" style="color: ${remainingAmount <= 0 ? '#dc2626' : '#059669'};">
            ${currency} ${Number(remainingAmount).toFixed(2)}
          </td>
        </tr>
      </table>

      <p style="font-size: 13px; color: #6b7280; line-height: 1.5; margin: 0;">
        ${isExceeded
          ? '⚠️ You have exceeded your budget limit for this month. Consider reviewing your recent transactions.'
          : '💡 You are approaching your limit. Keeping an eye on non-essential purchases will keep you on track!'}
      </p>
    </div>
    <div class="footer">
      Sent automatically by Smart Expense Tracker. To manage your budget and alert thresholds, visit the dashboard.
    </div>
  </div>
</body>
</html>
    `;
  }

  /**
   * Send budget alert email (WARNING or EXCEEDED)
   * Designed to be called asynchronously without blocking
   */
  async sendBudgetAlertEmail({
    to,
    userName = 'User',
    type = 'WARNING',
    monthlyLimit,
    amountSpent,
    percentageUsed,
    remainingAmount,
    currency = 'USD'
  }) {
    if (!to) {
      logger.warn('Cannot send budget alert email: recipient email address is missing');
      return false;
    }

    // Attempt to re-initialize transporter if not yet set up
    if (!this.transporter) {
      this.initTransporter();
    }

    if (!this.transporter) {
      logger.warn(`Email alert (${type}) skipped for ${to}: SMTP not configured`);
      return false;
    }

    const isExceeded = type === 'EXCEEDED' || percentageUsed >= 100;
    const subject = isExceeded
      ? `🚨 Urgent: Monthly Budget Limit Exceeded (${currency} ${Number(amountSpent).toFixed(2)} / ${Number(monthlyLimit).toFixed(2)})`
      : `⚠️ Notice: Monthly Budget Reached ${percentageUsed.toFixed(1)}% (${currency} ${Number(amountSpent).toFixed(2)} / ${Number(monthlyLimit).toFixed(2)})`;

    const html = this.generateBudgetAlertHtml({
      userName,
      type: isExceeded ? 'EXCEEDED' : 'WARNING',
      monthlyLimit,
      amountSpent,
      percentageUsed,
      remainingAmount,
      currency
    });

    try {
      const info = await this.transporter.sendMail({
        from: env.EMAIL_FROM,
        to,
        subject,
        html
      });
      logger.info(`✅ Budget alert email [${type}] sent to ${to}: ${info.messageId}`);
      return true;
    } catch (error) {
      logger.error(`❌ Failed to send budget alert email to ${to}:`, error.message);
      return false;
    }
  }
}

module.exports = new EmailService();
