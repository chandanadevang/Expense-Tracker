const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middleware/auth.middleware');
const { validateRequired } = require('../middleware/validate.middleware');

// Public routes
// Public routes
router.post('/register', validateRequired(['email', 'password', 'name']), authController.register);
router.post('/login', validateRequired(['email', 'password']), authController.login);
router.post('/google-login', authController.googleLogin);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password/:token', authController.resetPassword);

router.post('/login', validateRequired(['email', 'password']), authController.login);

// Protected routes
router.get('/me', authMiddleware, authController.getMe);
router.put('/profile', authMiddleware, authController.updateProfile);

module.exports = router;
