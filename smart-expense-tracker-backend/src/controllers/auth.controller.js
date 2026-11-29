const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userRepo = require('../repositories/user.repo');
const env = require('../config/env');
const ApiResponse = require('../utils/apiResponse');

class AuthController {
  // Existing methods ...
  // New method: Google login via ID token
  async googleLogin(req, res, next) {
    try {
      const { idToken } = req.body;
      if (!idToken) {
        return ApiResponse.error(res, 'Google ID token is required', 400);
      }
      // Verify token using Google Auth library
      const { OAuth2Client } = require('google-auth-library');
      const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
      const ticket = await client.verifyIdToken({ idToken, audience: process.env.GOOGLE_CLIENT_ID });
      const payload = ticket.getPayload();
      if (!payload) {
        return ApiResponse.error(res, 'Invalid Google token', 401);
      }
      // Find or create user
      let user = await userRepo.findByEmail(payload.email.toLowerCase().trim());
      if (!user) {
        // Create user with a random password placeholder
        const placeholderPwd = await bcrypt.hash(Math.random().toString(36).slice(-8), 10);
        user = await userRepo.create({
          email: payload.email.toLowerCase().trim(),
          password: placeholderPwd,
          name: payload.name || payload.email,
          currency: 'USD'
        });
      }
      const token = jwt.sign({ id: user.id, email: user.email }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
      return ApiResponse.success(res, 'Google login successful', { user: { id: user.id, email: user.email, name: user.name, currency: user.currency }, token });
    } catch (err) {
      next(err);
    }
  }

  // New method: Forgot password – send reset email
  async forgotPassword(req, res, next) {
    try {
      const { email } = req.body;
      if (!email) {
        return ApiResponse.error(res, 'Email is required', 400);
      }
      const user = await userRepo.findByEmail(email.toLowerCase().trim());
      if (!user) {
        // For security, don't reveal existence
        return ApiResponse.success(res, 'If the email exists, a reset link will be sent');
      }
      // Generate token
      const crypto = require('crypto');
      const resetToken = crypto.randomBytes(32).toString('hex');
      const hashed = crypto.createHash('sha256').update(resetToken).digest('hex');
      // Store hashed token and expiry in DB – using Prisma? We'll add fields to user via update
      await userRepo.update(user.id, {
        resetPasswordToken: hashed,
        resetPasswordExpire: new Date(Date.now() + 15 * 60 * 1000) // 15 mins
      });
      // Send email (using nodemailer)
      const nodemailer = require('nodemailer');
      const transporter = nodemailer.createTransport({
        service: 'Gmail',
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
      });
      const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
      const message = `<p>You requested a password reset. Click <a href="${resetUrl}">here</a> to reset. This link expires in 15 minutes.</p>`;
      await transporter.sendMail({ to: user.email, subject: 'Password Reset', html: message });
      return ApiResponse.success(res, 'Password reset email sent');
    } catch (err) {
      next(err);
    }
  }

      // New method: Reset password using token
  async resetPassword(req, res, next) {
    try {
      const { token } = req.params;
      const { password } = req.body;
      if (!token || !password) {
        return ApiResponse.error(res, 'Token and new password are required', 400);
      }
      const crypto = require('crypto');
      const hashed = crypto.createHash('sha256').update(token).digest('hex');
      const prisma = require('../config/prisma');
      // Find user with matching token and not expired
      const user = await prisma.user.findFirst({
        where: {
          resetPasswordToken: hashed,
          resetPasswordExpire: { gt: new Date() }
        }
      });
      if (!user) {
        return ApiResponse.error(res, 'Invalid or expired token', 400);
      }
      const hashedPwd = await bcrypt.hash(password, 10);
      await prisma.user.update({
        where: { id: user.id },
        data: {
          password: hashedPwd,
          resetPasswordToken: null,
          resetPasswordExpire: null
        }
      });
      return ApiResponse.success(res, 'Password has been reset successfully');
    } catch (err) {
      next(err);
    }
  }

  async resetPassword(req, res, next) {
    try {
      const { token } = req.params;
      const { password } = req.body;
      if (!token || !password) {
        return ApiResponse.error(res, 'Token and new password are required', 400);
      }
      const crypto = require('crypto');
      const hashed = crypto.createHash('sha256').update(token).digest('hex');
      // Find user with matching token and not expired
      const user = await userRepo.findByEmail(undefined); // placeholder replaced below
    } catch (err) {
      next(err);
    }
  }

  async register(req, res, next) {
    try {
      const { email, password, name, currency = 'USD' } = req.body;

      if (!email || !password || !name) {
        return ApiResponse.error(res, 'Email, password, and name are required', 400);
      }

      const existing = await userRepo.findByEmail(email.toLowerCase().trim());
      if (existing) {
        return ApiResponse.error(res, 'User with this email already exists', 409);
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await userRepo.create({
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        name: name.trim(),
        currency
      });

      const token = jwt.sign(
        { id: user.id, email: user.email },
        env.JWT_SECRET,
        { expiresIn: env.JWT_EXPIRES_IN }
      );

      return ApiResponse.created(res, 'User registered successfully', {
        user,
        token
      });
    } catch (err) {
      next(err);
    }
  }

  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return ApiResponse.error(res, 'Email and password are required', 400);
      }

      const user = await userRepo.findByEmail(email.toLowerCase().trim());
      if (!user) {
        return ApiResponse.error(res, 'Invalid email or password', 401);
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return ApiResponse.error(res, 'Invalid email or password', 401);
      }

      const token = jwt.sign(
        { id: user.id, email: user.email },
        env.JWT_SECRET,
        { expiresIn: env.JWT_EXPIRES_IN }
      );

      return ApiResponse.success(res, 'Login successful', {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          currency: user.currency,
          createdAt: user.createdAt
        },
        token
      });
    } catch (err) {
      next(err);
    }
  }

  async getMe(req, res, next) {
    try {
      const user = await userRepo.findById(req.user.id);
      if (!user) {
        return ApiResponse.error(res, 'User not found', 404);
      }
      return ApiResponse.success(res, 'Profile retrieved', user);
    } catch (err) {
      next(err);
    }
  }

  async updateProfile(req, res, next) {
    try {
      const { name, currency } = req.body;
      const updated = await userRepo.update(req.user.id, {
        ...(name && { name }),
        ...(currency && { currency })
      });
      return ApiResponse.success(res, 'Profile updated successfully', updated);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new AuthController();
