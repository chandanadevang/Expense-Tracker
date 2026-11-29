const transactionRepo = require('../repositories/transaction.repo');
const categorizationService = require('../services/categorization.service');
const budgetService = require('../services/budget.service');
const userBudgetService = require('../services/userBudget.service');
const ApiResponse = require('../utils/apiResponse');

class TransactionController {
  async getTransactions(req, res, next) {
    try {
      const {
        categoryId,
        type,
        startDate,
        endDate,
        minAmount,
        maxAmount,
        search,
        paymentMethod,
        isRecurring,
        page = 1,
        limit = 20,
        sortBy = 'date',
        sortOrder = 'desc'
      } = req.query;

      const filters = {
        categoryId,
        type,
        startDate,
        endDate,
        minAmount,
        maxAmount,
        search,
        paymentMethod,
        ...(isRecurring !== undefined && { isRecurring: isRecurring === 'true' })
      };

      const pagination = { page: parseInt(page, 10), limit: parseInt(limit, 10) };
      const sorting = { sortBy, sortOrder };

      const result = await transactionRepo.findMany(req.user.id, filters, pagination, sorting);
      return ApiResponse.paginated(res, 'Transactions retrieved successfully', result.transactions, result.pagination);
    } catch (err) {
      next(err);
    }
  }

  async getTransactionById(req, res, next) {
    try {
      const transaction = await transactionRepo.findById(req.params.id, req.user.id);
      if (!transaction) {
        return ApiResponse.error(res, 'Transaction not found', 404);
      }
      return ApiResponse.success(res, 'Transaction details retrieved', transaction);
    } catch (err) {
      next(err);
    }
  }

  async createTransaction(req, res, next) {
    try {
      const {
        amount,
        type = 'EXPENSE',
        description,
        merchant,
        date,
        paymentMethod,
        notes,
        tags = [],
        receiptId,
        isRecurring = false
      } = req.body;

      let { categoryId } = req.body;

      if (amount === undefined || amount === null || amount === '') {
        return ApiResponse.error(res, 'Amount is required', 400);
      }
      if (!description) {
        return ApiResponse.error(res, 'Description is required', 400);
      }

      // If category is not provided, run smart auto-categorization
      if (!categoryId) {
        const catResult = await categorizationService.categorize(
          req.user.id,
          description,
          merchant || '',
          type
        );
        if (catResult && catResult.category) {
          categoryId = catResult.category.id;
        }
      }

      if (!categoryId) {
        return ApiResponse.error(res, 'Category could not be determined. Please specify a categoryId.', 400);
      }

      const transaction = await transactionRepo.create({
        userId: req.user.id,
        categoryId,
        amount: Number(amount),
        type,
        description,
        merchant: merchant || null,
        date: date ? new Date(date) : new Date(),
        paymentMethod: paymentMethod || null,
        notes: notes || null,
        tags: Array.isArray(tags) ? tags : [],
        receiptId: receiptId || null,
        isRecurring: Boolean(isRecurring)
      });

      // Async trigger budget threshold check if expense
      if (type === 'EXPENSE') {
        budgetService.checkBudgetsAndNotify(req.user.id).catch(() => {});
        userBudgetService.checkAndSendBudgetAlert(req.user.id).catch(() => {});
      }

      return ApiResponse.created(res, 'Transaction created successfully', transaction);
    } catch (err) {
      next(err);
    }
  }

  async updateTransaction(req, res, next) {
    try {
      const { id } = req.params;
      const {
        amount,
        categoryId,
        type,
        description,
        merchant,
        date,
        paymentMethod,
        notes,
        tags,
        isRecurring
      } = req.body;

      const existing = await transactionRepo.findById(id, req.user.id);
      if (!existing) {
        return ApiResponse.error(res, 'Transaction not found', 404);
      }

      const updated = await transactionRepo.update(id, req.user.id, {
        ...(amount !== undefined && { amount: Number(amount) }),
        ...(categoryId && { categoryId }),
        ...(type && { type }),
        ...(description && { description }),
        ...(merchant !== undefined && { merchant }),
        ...(date && { date: new Date(date) }),
        ...(paymentMethod !== undefined && { paymentMethod }),
        ...(notes !== undefined && { notes }),
        ...(tags !== undefined && { tags }),
        ...(isRecurring !== undefined && { isRecurring })
      });

      // Async trigger budget threshold check if expense
      if (updated.type === 'EXPENSE' || existing.type === 'EXPENSE') {
        budgetService.checkBudgetsAndNotify(req.user.id).catch(() => {});
        userBudgetService.checkAndSendBudgetAlert(req.user.id).catch(() => {});
      }

      return ApiResponse.success(res, 'Transaction updated successfully', updated);
    } catch (err) {
      next(err);
    }
  }

  async deleteTransaction(req, res, next) {
    try {
      const { id } = req.params;
      const existing = await transactionRepo.findById(id, req.user.id);
      if (!existing) {
        return ApiResponse.error(res, 'Transaction not found', 404);
      }

      await transactionRepo.delete(id, req.user.id);
      // Async trigger budget threshold check if deleted transaction was an expense
      if (existing.type === 'EXPENSE') {
        budgetService.checkBudgetsAndNotify(req.user.id).catch(() => {});
        userBudgetService.checkAndSendBudgetAlert(req.user.id).catch(() => {});
      }
      return ApiResponse.success(res, 'Transaction deleted successfully');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new TransactionController();
