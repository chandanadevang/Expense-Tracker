const budgetRepo = require('../repositories/budget.repo');
const budgetService = require('../services/budget.service');
const userBudgetService = require('../services/userBudget.service');
const ApiResponse = require('../utils/apiResponse');

class BudgetController {
  async getBudgets(req, res, next) {
    try {
      const budgetsWithProgress = await budgetService.getUserBudgetsWithProgress(req.user.id);
      return ApiResponse.success(res, 'Budgets retrieved successfully', budgetsWithProgress);
    } catch (err) {
      next(err);
    }
  }

  async getBudgetById(req, res, next) {
    try {
      const budget = await budgetRepo.findById(req.params.id, req.user.id);
      if (!budget) {
        return ApiResponse.error(res, 'Budget not found', 404);
      }
      const progress = await budgetService.calculateBudgetProgress(budget);
      return ApiResponse.success(res, 'Budget details retrieved', progress);
    } catch (err) {
      next(err);
    }
  }

  async createBudget(req, res, next) {
    try {
      const {
        categoryId,
        amount,
        period = 'MONTHLY',
        startDate = new Date(),
        endDate = null,
        alertThreshold = 0.80
      } = req.body;

      if (!amount || Number(amount) <= 0) {
        return ApiResponse.error(res, 'A positive budget amount is required', 400);
      }

      // Check if duplicate active budget for same category/overall period exists
      const existing = await budgetRepo.findByCategoryAndPeriod(req.user.id, categoryId, period, new Date(startDate));
      if (existing) {
        return ApiResponse.error(res, 'An active budget already exists for this period and category', 409);
      }

      const budget = await budgetRepo.create({
        userId: req.user.id,
        categoryId: categoryId || null,
        amount: Number(amount),
        period,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        alertThreshold: Number(alertThreshold)
      });

      const progress = await budgetService.calculateBudgetProgress(budget);
      // Async trigger budget check after creating a budget (non‑blocking)
      budgetService.checkBudgetsAndNotify(req.user.id).catch(() => {});
      return ApiResponse.created(res, 'Budget created successfully', progress);
    } catch (err) {
      next(err);
    }
  }

  async updateBudget(req, res, next) {
    try {
      const { id } = req.params;
      const { amount, alertThreshold, endDate } = req.body;

      const existing = await budgetRepo.findById(id, req.user.id);
      if (!existing) {
        return ApiResponse.error(res, 'Budget not found', 404);
      }

      const updated = await budgetRepo.update(id, req.user.id, {
        ...(amount !== undefined && { amount: Number(amount) }),
        ...(alertThreshold !== undefined && { alertThreshold: Number(alertThreshold) }),
        ...(endDate !== undefined && { endDate: endDate ? new Date(endDate) : null })
      });

      const progress = await budgetService.calculateBudgetProgress(updated);
      return ApiResponse.success(res, 'Budget updated successfully', progress);
    } catch (err) {
      next(err);
    }
  }

  async deleteBudget(req, res, next) {
    try {
      const { id } = req.params;
      const existing = await budgetRepo.findById(id, req.user.id);
      if (!existing) {
        return ApiResponse.error(res, 'Budget not found', 404);
      }

      await budgetRepo.delete(id, req.user.id);
      return ApiResponse.success(res, 'Budget deleted successfully');
    } catch (err) {
      next(err);
    }
  }

  async checkBudgets(req, res, next) {
    try {
      const alerts = await budgetService.checkBudgetsAndNotify(req.user.id);
      return ApiResponse.success(res, 'Budget check completed', { alertsGenerated: alerts.length, alerts });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new BudgetController();
