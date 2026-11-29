const express = require('express');
const router = express.Router();
const budgetController = require('../controllers/budget.controller');
const authMiddleware = require('../middleware/auth.middleware');
const { validateRequired } = require('../middleware/validate.middleware');

router.use(authMiddleware);

router.get('/', budgetController.getBudgets);
router.get('/check', budgetController.checkBudgets);
router.get('/:id', budgetController.getBudgetById);
router.post('/', validateRequired(['amount']), budgetController.createBudget);
router.put('/:id', budgetController.updateBudget);
router.delete('/:id', budgetController.deleteBudget);

module.exports = router;
