const recurringRepo = require('../repositories/recurring.repo');
const recurringService = require('../services/recurring.service');
const ApiResponse = require('../utils/apiResponse');

class RecurringController {
  async getRecurringExpenses(req, res, next) {
    try {
      const expenses = await recurringRepo.findAllForUser(req.user.id);
      return ApiResponse.success(res, 'Recurring expenses retrieved', expenses);
    } catch (err) {
      next(err);
    }
  }

  async getRecurringById(req, res, next) {
    try {
      const expense = await recurringRepo.findById(req.params.id, req.user.id);
      if (!expense) {
        return ApiResponse.error(res, 'Recurring expense not found', 404);
      }
      return ApiResponse.success(res, 'Recurring expense details retrieved', expense);
    } catch (err) {
      next(err);
    }
  }

  async createRecurringExpense(req, res, next) {
    try {
      const {
        categoryId,
        merchant,
        amount,
        frequency = 'MONTHLY',
        nextDueDate,
        autoAdd = false
      } = req.body;

      if (!categoryId || !merchant || !amount || !nextDueDate) {
        return ApiResponse.error(res, 'Category, merchant, amount, and nextDueDate are required', 400);
      }

      const created = await recurringRepo.create({
        userId: req.user.id,
        categoryId,
        merchant: merchant.trim(),
        amount: Number(amount),
        frequency,
        nextDueDate: new Date(nextDueDate),
        autoAdd: Boolean(autoAdd)
      });

      return ApiResponse.created(res, 'Recurring expense created successfully', created);
    } catch (err) {
      next(err);
    }
  }

  async updateRecurringExpense(req, res, next) {
    try {
      const { id } = req.params;
      const { categoryId, merchant, amount, frequency, nextDueDate, isActive, autoAdd } = req.body;

      const existing = await recurringRepo.findById(id, req.user.id);
      if (!existing) {
        return ApiResponse.error(res, 'Recurring expense not found', 404);
      }

      const updated = await recurringRepo.update(id, req.user.id, {
        ...(categoryId && { categoryId }),
        ...(merchant && { merchant: merchant.trim() }),
        ...(amount !== undefined && { amount: Number(amount) }),
        ...(frequency && { frequency }),
        ...(nextDueDate && { nextDueDate: new Date(nextDueDate) }),
        ...(isActive !== undefined && { isActive }),
        ...(autoAdd !== undefined && { autoAdd })
      });

      return ApiResponse.success(res, 'Recurring expense updated successfully', updated);
    } catch (err) {
      next(err);
    }
  }

  async deleteRecurringExpense(req, res, next) {
    try {
      const { id } = req.params;
      const existing = await recurringRepo.findById(id, req.user.id);
      if (!existing) {
        return ApiResponse.error(res, 'Recurring expense not found', 404);
      }

      await recurringRepo.delete(id, req.user.id);
      return ApiResponse.success(res, 'Recurring expense deleted successfully');
    } catch (err) {
      next(err);
    }
  }

  async detectCandidates(req, res, next) {
    try {
      const candidates = await recurringService.detectRecurringExpenses(req.user.id);
      return ApiResponse.success(res, 'Recurring candidates detected', candidates);
    } catch (err) {
      next(err);
    }
  }

  async processDue(req, res, next) {
    try {
      const processed = await recurringService.processDueRecurringExpenses();
      return ApiResponse.success(res, 'Due recurring expenses processed', processed);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new RecurringController();
