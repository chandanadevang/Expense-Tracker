const analyticsService = require('../services/analytics.service');
const recommendationService = require('../services/recommendation.service');
const ApiResponse = require('../utils/apiResponse');

class AnalyticsController {
  async getMonthlyTrends(req, res, next) {
    try {
      const { months = 6 } = req.query;
      const trends = await analyticsService.getMonthlyTrends(req.user.id, parseInt(months, 10));
      return ApiResponse.success(res, 'Monthly trends retrieved', trends);
    } catch (err) {
      next(err);
    }
  }

  async getDailyTrends(req, res, next) {
    try {
      const { startDate, endDate } = req.query;
      const trends = await analyticsService.getDailySpendingTrends(req.user.id, startDate, endDate);
      return ApiResponse.success(res, 'Daily trends retrieved', trends);
    } catch (err) {
      next(err);
    }
  }

  async getCategoryBreakdown(req, res, next) {
    try {
      const { startDate, endDate, type = 'EXPENSE' } = req.query;
      const breakdown = await analyticsService.getCategoryBreakdown(req.user.id, startDate, endDate, type);
      return ApiResponse.success(res, 'Category breakdown retrieved', breakdown);
    } catch (err) {
      next(err);
    }
  }

  async getRecommendations(req, res, next) {
    try {
      const insights = await recommendationService.generateRecommendations(req.user.id);
      return ApiResponse.success(res, 'AI recommendations generated', insights);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new AnalyticsController();
