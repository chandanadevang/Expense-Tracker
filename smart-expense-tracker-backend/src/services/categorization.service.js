const categoryRepo = require('../repositories/category.repo');
const { DEFAULT_CATEGORIES } = require('../constants/categories');
const { anthropic, model } = require('../config/anthropic');
const { CATEGORIZATION_SYSTEM_PROMPT } = require('../prompts/receiptExtraction');
const logger = require('../utils/logger');

class CategorizationService {
  /**
   * Automatically categorize a transaction based on description, merchant, and type
   */
  async categorize(userId, description = '', merchant = '', type = 'EXPENSE') {
    const textToAnalyze = `${description} ${merchant}`.toLowerCase();

    // 1. Fast local rule-based keyword matching
    for (const cat of DEFAULT_CATEGORIES) {
      if (cat.type === type) {
        for (const kw of cat.keywords) {
          if (textToAnalyze.includes(kw.toLowerCase())) {
            const dbCategory = await categoryRepo.findByName(cat.name, userId);
            if (dbCategory) {
              return {
                category: dbCategory,
                confidence: 0.9,
                method: 'keyword_match',
                matchedKeyword: kw
              };
            }
          }
        }
      }
    }

    // 2. Intelligent AI categorization fallback using Groq
    if (anthropic && (description || merchant)) {
      try {
        const prompt = `Classify this transaction:
Merchant: ${merchant || 'Unknown'}
Description: ${description || 'Unknown'}
Transaction Type: ${type}`;

        const response = await anthropic.messages.create({
          model,
          max_tokens: 250,
          system: CATEGORIZATION_SYSTEM_PROMPT,
          messages: [{ role: 'user', content: prompt }]
        });

        const rawText = response.content?.[0]?.text || '';
        let cleaned = rawText.trim();
        if (cleaned.startsWith('```json')) {
          cleaned = cleaned.replace(/^```json/, '').replace(/```$/, '').trim();
        } else if (cleaned.startsWith('```')) {
          cleaned = cleaned.replace(/^```/, '').replace(/```$/, '').trim();
        }

        const parsed = JSON.parse(cleaned);
        if (parsed.category) {
          const dbCategory = await categoryRepo.findByName(parsed.category, userId);
          if (dbCategory) {
            return {
              category: dbCategory,
              confidence: parsed.confidence || 0.85,
              method: 'groq',
              reasoning: parsed.reasoning
            };
          }
        }
      } catch (aiErr) {
        logger.warn('AI categorization failed, using fallback:', aiErr.message);
      }
    }

    // 3. Default fallback category
    const defaultName = type === 'INCOME' ? 'Other Income' : 'Other Expense';
    let defaultCat = await categoryRepo.findByName(defaultName, userId);

    if (!defaultCat) {
      // If db not seeded yet, pick first available category
      const all = await categoryRepo.findAllForUser(userId);
      defaultCat = all.find((c) => c.type === type) || all[0];
    }

    return {
      category: defaultCat,
      confidence: 0.5,
      method: 'default_fallback'
    };
  }
}

module.exports = new CategorizationService();
