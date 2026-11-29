const express = require('express');
const router = express.Router();
const receiptController = require('../controllers/receipt.controller');
const authMiddleware = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

router.use(authMiddleware);

router.post('/upload', upload.single('receipt'), receiptController.uploadAndProcessReceipt);
router.get('/', receiptController.getReceipts);
router.get('/:id', receiptController.getReceiptById);
router.delete('/:id', receiptController.deleteReceipt);

module.exports = router;
