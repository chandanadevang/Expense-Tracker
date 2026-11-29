const { anthropic, model } = require('../config/anthropic');
const analyticsRepo = require('../repositories/analytics.repo');
const recurringRepo = require('../repositories/recurring.repo');
const budgetRepo = require('../repositories/budget.repo');
const { getStartOfMonth, getEndOfMonth, getPreviousMonthRange } = require('../utils/date');
const logger = require('../utils/logger');

class RecommendationService {
  /**
   * Generate AI-powered financial insights and recommendations using Groq
   */
  async generateRecommendations(userId) {
    const currentStart = getStartOfMonth(new Date());
    const currentEnd = getEndOfMonth(new Date());
    const { start: prevStart, end: prevEnd } = getPreviousMonthRange(new Date());

    const [
      currentTotals,
      prevTotals,
      categories,
      topMerchants,
      recurringExpenses,
      budgets
    ] = await Promise.all([
      analyticsRepo.getTotals(userId, currentStart, currentEnd),
      analyticsRepo.getTotals(userId, prevStart, prevEnd),
      analyticsRepo.getCategorySpending(userId, currentStart, currentEnd),
      analyticsRepo.getTopMerchants(userId, currentStart, currentEnd, 5),
      recurringRepo.findAllForUser(userId),
      budgetRepo.findAllForUser(userId)
    ]);

    // Rule-based heuristic recommendations (always available)
    const ruleBasedTips = [];

    if (currentTotals.expense > currentTotals.income && currentTotals.income > 0) {
      ruleBasedTips.push({
        title: 'Negative Cashflow Warning',
        severity: 'HIGH',
        category: 'Cashflow',
        recommendation: `Your expenses ($${currentTotals.expense}) have surpassed your income ($${currentTotals.income}) this month. Consider cutting non-essential spending.`,
        action: 'Review Discretionary Spending'
      });
    }

    const totalRecurring = recurringExpenses
      .filter((r) => r.isActive)
      .reduce((sum, r) => sum + Number(r.amount), 0);

    if (currentTotals.income > 0 && totalRecurring > (currentTotals.income * 0.35)) {
      ruleBasedTips.push({
        title: 'High Fixed Subscriptions',
        severity: 'MEDIUM',
        category: 'Recurring',
        recommendation: `Your active recurring subscriptions account for $${totalRecurring.toFixed(2)}/month. Review active memberships to cut unused services.`,
        action: 'Audit Recurring Subscriptions'
      });
    }

    // If Groq AI is available, generate deep personalized recommendations
    if (anthropic) {
      try {
        const financialContext = {
          currentMonth: {
            income: currentTotals.income,
            expense: currentTotals.expense,
            savings: currentTotals.savings
          },
          previousMonthExpense: prevTotals.expense,
          topSpendingCategories: categories.slice(0, 5),
          topMerchants,
          activeRecurringTotal: totalRecurring,
          activeBudgetsCount: budgets.length
        };

        const prompt = `You are a certified financial coach. Analyze the user's spending data and generate 3 to 4 actionable, highly specific financial recommendations.
Financial Data:
${JSON.stringify(financialContext, null, 2)}

Respond ONLY with valid JSON array:
[
  {
    "title": "Short title",
    "severity": "LOW | MEDIUM | HIGH",
    "category": "Category name",
    "recommendation": "Detailed advice with specific numbers where applicable",
    "potentialSavings": "$50 - $100 / month",
    "action": "Concrete step the user should take"
  }
]`;

        const response = await anthropic.messages.create({
          model,
          max_tokens: 1000,
          messages: [{ role: 'user', content: prompt }]
        });

        const rawText = response.content?.[0]?.text || '';
        let cleaned = rawText.trim();
        if (cleaned.startsWith('```json')) {
          cleaned = cleaned.replace(/^```json/, '').replace(/```$/, '').trim();
        } else if (cleaned.startsWith('```')) {
          cleaned = cleaned.replace(/^```/, '').replace(/```$/, '').trim();
        }

        const aiRecommendations = JSON.parse(cleaned);
        if (Array.isArray(aiRecommendations) && aiRecommendations.length > 0) {
          return {
            recommendations: [...ruleBasedTips, ...aiRecommendations],
            summary: {
              totalMonthlySpend: currentTotals.expense,
              activeRecurringTotal: totalRecurring,
              savingsRate: currentTotals.income > 0 ? ((currentTotals.savings / currentTotals.income) * 100).toFixed(1) : 0
            }
          };
        }
      } catch (err) {
        logger.warn('Groq recommendation generation failed, returning rule-based:', err.message);
      }
    }

    return {
      recommendations: ruleBasedTips.length > 0 ? ruleBasedTips : [
        {
          title: 'Establish Category Budgets',
          severity: 'LOW',
          category: 'Budgeting',
          recommendation: 'Track spending against specific monthly targets for Food, Shopping, and Entertainment to boost savings.',
          action: 'Create New Budget Target'
        }
      ],
      summary: {
        totalMonthlySpend: currentTotals.expense,
        activeRecurringTotal: totalRecurring,
        savingsRate: currentTotals.income > 0 ? ((currentTotals.savings / currentTotals.income) * 100).toFixed(1) : 0
      }
    };
  }
}

module.exports = new RecommendationService();
