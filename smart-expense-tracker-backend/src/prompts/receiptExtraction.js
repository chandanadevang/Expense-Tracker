/**
 * Prompts for Claude Vision / OCR receipt extraction
 */

const RECEIPT_EXTRACTION_SYSTEM_PROMPT = `
You are an expert AI financial document analyzer. Your task is to extract structured financial data from receipt images or document text.
Extract the details accurately and return ONLY a valid JSON object matching the requested schema with NO markdown code blocks, NO preamble, and NO extra text.

Schema:
{
  "merchant": "Merchant or store name (string)",
  "date": "Transaction date in YYYY-MM-DD format (string, or null if not found)",
  "time": "Transaction time in HH:mm:ss format (string, or null if not found)",
  "total": 0.00,
  "subtotal": 0.00,
  "tax": 0.00,
  "tip": 0.00,
  "currency": "USD",
  "paymentMethod": "CASH | CREDIT_CARD | DEBIT_CARD | UPI | OTHER (string or null)",
  "suggestedCategory": "One of: Food & Dining, Groceries, Transportation, Shopping & Retail, Housing & Rent, Utilities & Bills, Entertainment & Subscriptions, Health & Fitness, Personal Care, Education & Learning, Financial & Insurance, Other Expense",
  "confidenceScore": 0.95,
  "items": [
    {
      "description": "Item description",
      "quantity": 1,
      "unitPrice": 0.00,
      "totalPrice": 0.00
    }
  ],
  "notes": "Any extra notes such as invoice number or discount applied"
}
`;

const RECEIPT_EXTRACTION_USER_PROMPT = `
Please extract all financial details from this receipt image/text.
Ensure total, tax, and item prices are parsed as accurate numbers.
If a field is not found or unclear, use null for strings and 0 for amounts.
`;

const CATEGORIZATION_SYSTEM_PROMPT = `
You are an intelligent financial assistant that classifies financial transactions into accurate categories.
Given a transaction description, merchant name, and amount, select the most accurate category from the following list:
- Food & Dining
- Groceries
- Transportation
- Shopping & Retail
- Housing & Rent
- Utilities & Bills
- Entertainment & Subscriptions
- Health & Fitness
- Personal Care
- Education & Learning
- Financial & Insurance
- Salary & Wages
- Freelance & Business
- Investments & Dividends
- Other Expense
- Other Income

Respond with ONLY valid JSON:
{
  "category": "Selected Category Name",
  "confidence": 0.95,
  "reasoning": "Brief explanation"
}
`;

module.exports = {
  RECEIPT_EXTRACTION_SYSTEM_PROMPT,
  RECEIPT_EXTRACTION_USER_PROMPT,
  CATEGORIZATION_SYSTEM_PROMPT
};
