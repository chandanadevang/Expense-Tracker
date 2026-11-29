const categoryRepo = require('../repositories/category.repo');
const categorizationService = require('../services/categorization.service');
const ApiResponse = require('../utils/apiResponse');

class CategoryController {
  async getCategories(req, res, next) {
    try {
      const categories = await categoryRepo.findAllForUser(req.user.id);
      return ApiResponse.success(res, 'Categories retrieved', categories);
    } catch (err) {
      next(err);
    }
  }

  async createCategory(req, res, next) {
    try {
      const { name, type = 'EXPENSE', icon, color, keywords = [] } = req.body;

      if (!name) {
        return ApiResponse.error(res, 'Category name is required', 400);
      }

      const existing = await categoryRepo.findByName(name, req.user.id);
      if (existing) {
        return ApiResponse.error(res, 'Category with this name already exists', 409);
      }

      const category = await categoryRepo.create({
        name: name.trim(),
        type,
        icon: icon || 'tag',
        color: color || '#6c757d',
        keywords: Array.isArray(keywords) ? keywords : [],
        isDefault: false,
        userId: req.user.id
      });

      return ApiResponse.created(res, 'Category created successfully', category);
    } catch (err) {
      next(err);
    }
  }

  async updateCategory(req, res, next) {
    try {
      const { id } = req.params;
      const { name, type, icon, color, keywords } = req.body;

      const category = await categoryRepo.findById(id);
      if (!category) {
        return ApiResponse.error(res, 'Category not found', 404);
      }

      if (category.isDefault || category.userId !== req.user.id) {
        return ApiResponse.error(res, 'Cannot modify system default or unauthorized category', 403);
      }

      const updated = await categoryRepo.update(id, req.user.id, {
        ...(name && { name: name.trim() }),
        ...(type && { type }),
        ...(icon && { icon }),
        ...(color && { color }),
        ...(keywords && { keywords })
      });

      return ApiResponse.success(res, 'Category updated successfully', updated);
    } catch (err) {
      next(err);
    }
  }

  async deleteCategory(req, res, next) {
    try {
      const { id } = req.params;
      const category = await categoryRepo.findById(id);

      if (!category) {
        return ApiResponse.error(res, 'Category not found', 404);
      }

      if (category.isDefault || category.userId !== req.user.id) {
        return ApiResponse.error(res, 'Cannot delete system default or unauthorized category', 403);
      }

      await categoryRepo.delete(id, req.user.id);
      return ApiResponse.success(res, 'Category deleted successfully');
    } catch (err) {
      next(err);
    }
  }

  async suggestCategory(req, res, next) {
    try {
      const { description, merchant, type = 'EXPENSE' } = req.query;

      if (!description && !merchant) {
        return ApiResponse.error(res, 'Description or merchant is required', 400);
      }

      const suggestion = await categorizationService.categorize(
        req.user.id,
        description || '',
        merchant || '',
        type
      );

      return ApiResponse.success(res, 'Category suggested', suggestion);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new CategoryController();
