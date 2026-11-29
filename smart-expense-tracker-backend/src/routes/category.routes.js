const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');
const authMiddleware = require('../middleware/auth.middleware');
const { validateRequired } = require('../middleware/validate.middleware');

router.use(authMiddleware);

router.get('/', categoryController.getCategories);
router.get('/suggest', categoryController.suggestCategory);
router.post('/', validateRequired(['name']), categoryController.createCategory);
router.put('/:id', categoryController.updateCategory);
router.delete('/:id', categoryController.deleteCategory);

module.exports = router;
