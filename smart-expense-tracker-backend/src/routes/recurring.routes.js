const express = require('express');
const router = express.Router();
const recurringController = require('../controllers/recurring.controller');
const authMiddleware = require('../middleware/auth.middleware');
const { validateRequired } = require('../middleware/validate.middleware');

router.use(authMiddleware);

router.get('/', recurringController.getRecurringExpenses);
router.get('/detect', recurringController.detectCandidates);
router.post('/process-due', recurringController.processDue);
router.get('/:id', recurringController.getRecurringById);
router.post('/', validateRequired(['categoryId', 'merchant', 'amount', 'nextDueDate']), recurringController.createRecurringExpense);
router.put('/:id', recurringController.updateRecurringExpense);
router.delete('/:id', recurringController.deleteRecurringExpense);

module.exports = router;
