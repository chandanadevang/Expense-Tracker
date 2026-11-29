const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analytics.controller');
const authMiddleware = require('../middleware/auth.middleware');

router.use(authMiddleware);

router.get('/monthly-trends', analyticsController.getMonthlyTrends);
router.get('/daily-trends', analyticsController.getDailyTrends);
router.get('/categories', analyticsController.getCategoryBreakdown);
router.get('/recommendations', analyticsController.getRecommendations);

module.exports = router;
