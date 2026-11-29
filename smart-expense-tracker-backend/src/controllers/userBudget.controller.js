const userBudgetService = require('../services/userBudget.service');
const ApiResponse = require('../utils/apiResponse');

class UserBudgetController {
  /**
   * GET /api/budget
   * Return the limit, amount spent this month, and percentage used
   */
  async getBudget(req, res, next) {
    try {
      const budgetStatus = await userBudgetService.getBudgetStatus(req.user.id);
      return ApiResponse.success(res, 'Monthly budget retrieved successfully', budgetStatus);
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST/PUT /api/budget
   * Set or update user's monthly limit and alert threshold
   */
  async setBudget(req, res, next) {
    try {
      const { monthlyLimit, limit, alertThreshold } = req.body;
      const targetLimit = monthlyLimit !== undefined ? monthlyLimit : limit;

      if (targetLimit === undefined || targetLimit === null || targetLimit === '') {
        return ApiResponse.error(res, 'Monthly limit is required (monthlyLimit or limit)', 400);
      }

      const numLimit = Number(targetLimit);
      if (isNaN(numLimit) || numLimit <= 0) {
        return ApiResponse.error(res, 'Monthly limit must be a positive number', 400);
      }

      let threshold = 80;
      if (alertThreshold !== undefined && alertThreshold !== null && alertThreshold !== '') {
        threshold = parseInt(alertThreshold, 10);
        if (isNaN(threshold) || threshold < 1 || threshold > 100) {
          return ApiResponse.error(res, 'Alert threshold must be an integer between 1 and 100', 400);
        }
      }

      const updated = await userBudgetService.setBudget(req.user.id, {
        monthlyLimit: numLimit,
        alertThreshold: threshold
      });

      return ApiResponse.success(res, 'Monthly budget limit saved successfully', updated);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new UserBudgetController();
