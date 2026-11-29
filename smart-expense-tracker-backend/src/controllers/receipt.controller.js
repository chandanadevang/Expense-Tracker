const fs = require('fs');
const receiptRepo = require('../repositories/receipt.repo');
const transactionRepo = require('../repositories/transaction.repo');
const ocrService = require('../services/ocr.service');
const categorizationService = require('../services/categorization.service');
const ApiResponse = require('../utils/apiResponse');

class ReceiptController {
  async uploadAndProcessReceipt(req, res, next) {
    try {
      if (!req.file) {
        return ApiResponse.error(res, 'No receipt file uploaded', 400);
      }

      const { autoCreateTransaction = 'false' } = req.body;

      // 1. Create PENDING receipt entry
      const receipt = await receiptRepo.create({
        userId: req.user.id,
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        path: req.file.path,
        fileSize: req.file.size,
        status: 'PENDING'
      });

      // 2. Perform OCR & extraction via Vision AI
      const extractedData = await ocrService.extractReceiptData(req.file.path, req.file.mimetype);

      // 3. Update receipt status
      const updatedReceipt = await receiptRepo.update(receipt.id, req.user.id, {
        parsedData: extractedData,
        status: extractedData.confidenceScore > 0.4 ? 'PROCESSED' : 'FAILED',
        rawText: extractedData.notes || null
      });

      let createdTransaction = null;

      // 4. Optionally auto-create the transaction
      if (autoCreateTransaction === 'true' && extractedData.total > 0) {
        const catResult = await categorizationService.categorize(
          req.user.id,
          extractedData.merchant,
          extractedData.suggestedCategory,
          'EXPENSE'
        );

        createdTransaction = await transactionRepo.create({
          userId: req.user.id,
          categoryId: catResult.category.id,
          amount: extractedData.total,
          type: 'EXPENSE',
          description: `Receipt: ${extractedData.merchant}`,
          merchant: extractedData.merchant,
          date: extractedData.date ? new Date(extractedData.date) : new Date(),
          paymentMethod: extractedData.paymentMethod || 'OTHER',
          receiptId: receipt.id,
          notes: extractedData.notes || null
        });
      }

      return ApiResponse.created(res, 'Receipt uploaded and processed successfully', {
        receipt: updatedReceipt,
        extractedData,
        transaction: createdTransaction
      });
    } catch (err) {
      next(err);
    }
  }

  async getReceipts(req, res, next) {
    try {
      const { page = 1, limit = 20 } = req.query;
      const result = await receiptRepo.findAllForUser(req.user.id, {
        page: parseInt(page, 10),
        limit: parseInt(limit, 10)
      });
      return ApiResponse.paginated(res, 'Receipts retrieved', result.receipts, result.pagination);
    } catch (err) {
      next(err);
    }
  }

  async getReceiptById(req, res, next) {
    try {
      const receipt = await receiptRepo.findById(req.params.id, req.user.id);
      if (!receipt) {
        return ApiResponse.error(res, 'Receipt not found', 404);
      }
      return ApiResponse.success(res, 'Receipt details retrieved', receipt);
    } catch (err) {
      next(err);
    }
  }

  async deleteReceipt(req, res, next) {
    try {
      const receipt = await receiptRepo.findById(req.params.id, req.user.id);
      if (!receipt) {
        return ApiResponse.error(res, 'Receipt not found', 404);
      }

      // Delete file on disk if exists
      if (receipt.path && fs.existsSync(receipt.path)) {
        try {
          fs.unlinkSync(receipt.path);
        } catch (_) {}
      }

      await receiptRepo.delete(req.params.id, req.user.id);
      return ApiResponse.success(res, 'Receipt deleted successfully');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new ReceiptController();
