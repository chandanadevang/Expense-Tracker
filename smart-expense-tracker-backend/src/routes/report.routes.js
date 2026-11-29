const express = require('express');
const router = express.Router();
const reportController = require('../controllers/report.controller');
const authMiddleware = require('../middleware/auth.middleware');

router.use(authMiddleware);

router.get('/summary', reportController.getSummaryReport);
router.get('/export-csv', reportController.exportCsv);

module.exports = router;
