const express = require('express');
const router = express.Router();
const userBudgetController = require('../controllers/userBudget.controller');
const authMiddleware = require('../middleware/auth.middleware');

// All routes are protected by JWT auth middleware
router.use(authMiddleware);

router.get('/', userBudgetController.getBudget);
router.post('/', userBudgetController.setBudget);
router.put('/', userBudgetController.setBudget);

module.exports = router;
