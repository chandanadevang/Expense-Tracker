const fs = require('fs');
const path = require('path');
const env = require('../config/env');
const { RECEIPT_EXTRACTION_SYSTEM_PROMPT, RECEIPT_EXTRACTION_USER_PROMPT } = require('../prompts/receiptExtraction');
const logger = require('../utils/logger');

const apiKey = env.GROQ_API_KEY;
const model = env.GROQ_MODEL || 'qwen/qwen3.8-27b';

class OcrService {
  async extractReceiptData(filePath, mimeType) {
    if (!fs.existsSync(filePath)) {
      throw new Error(`Receipt file not found: ${filePath}`);
    }

    if (!apiKey) {
      logger.warn('GROQ_API_KEY is not configured. Returning default OCR data.');
      return this._generateFallbackData(filePath, 'GROQ_API_KEY missing');
    }

    try {
      const base64Data = fs.readFileSync(filePath).toString('base64');

      let mediaType = mimeType;
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)) {
        mediaType = 'image/jpeg';
      }

      logger.info(`Sending receipt to Groq (${model}) for extraction...`);

      const messages = [
        {
          role: 'system',
          content: RECEIPT_EXTRACTION_SYSTEM_PROMPT
        },
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: {
                url: `data:${mediaType};base64,${base64Data}`
              }
            },
            {
              type: 'text',
              text: RECEIPT_EXTRACTION_USER_PROMPT
            }
          ]
        }
      ];

      const payload = {
        model,
        messages,
        max_tokens: 2000,
        temperature: 0.1,
        response_format: { type: 'json_object' }
      };

      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`Groq API returned HTTP ${response.status}: ${errorBody}`);
      }

      const data = await response.json();
      const responseText = data.choices?.[0]?.message?.content || '';

      logger.info('Groq OCR raw response: ' + responseText);

      return this._parseJsonResponse(responseText);
    } catch (err) {
      logger.error('Error during Groq OCR extraction:', err);
      return this._generateFallbackData(filePath, err.message);
    }
  }

  _parseJsonResponse(rawText) {
    try {
      let cleaned = rawText.trim();
      if (cleaned.startsWith('```')) {
        cleaned = cleaned.replace(/^```(json)?/, '').replace(/```$/, '').trim();
      }

      const parsed = JSON.parse(cleaned);

      return {
        merchant: parsed.merchant || 'Unknown Merchant',
        date: parsed.date || new Date().toISOString().split('T')[0],
        total: Number(parsed.total || 0),
        subtotal: Number(parsed.subtotal || 0),
        tax: Number(parsed.tax || 0),
        tip: Number(parsed.tip || 0),
        currency: parsed.currency || 'USD',
        paymentMethod: parsed.paymentMethod || 'OTHER',
        suggestedCategory: parsed.suggestedCategory || 'Other Expense',
        confidenceScore: parsed.confidenceScore || 0.85,
        items: Array.isArray(parsed.items) ? parsed.items : [],
        notes: parsed.notes || '',
        rawExtraction: parsed
      };
    } catch (parseError) {
      logger.error('Failed to parse Groq JSON response:', parseError);
      return {
        merchant: 'Unknown Merchant',
        date: new Date().toISOString().split('T')[0],
        total: 0,
        subtotal: 0,
        tax: 0,
        tip: 0,
        currency: 'USD',
        paymentMethod: 'OTHER',
        suggestedCategory: 'Other Expense',
        confidenceScore: 0.3,
        items: [],
        notes: 'Failed to parse AI response into structured JSON',
        rawText
      };
    }
  }

  _generateFallbackData(filePath, errorReason = 'Groq client uninitialized') {
    const filename = path.basename(filePath);
    return {
      merchant: 'Receipt Merchant',
      date: new Date().toISOString().split('T')[0],
      total: 0.0,
      subtotal: 0.0,
      tax: 0.0,
      tip: 0.0,
      currency: 'USD',
      paymentMethod: 'OTHER',
      suggestedCategory: 'Other Expense',
      confidenceScore: 0.5,
      items: [],
      notes: `Fallback extraction (${errorReason}) for ${filename}`
    };
  }
}

module.exports = new OcrService();
