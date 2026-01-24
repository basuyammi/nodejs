const express = require('express');
const { authenticateToken } = require('../../middleware/auth.middleware');
const { register, login, sendOtp, loginWithOtp, loginWithFirebase, getMe, refreshToken, forgotPassword, logout } = require('./auth.controller');
const otpRateLimiter = require('../../middleware/rateLimiter');

const router = express.Router();

// Apply Decryption Middleware (Removed, handled in controller)
router.post('/register', register);
router.post('/login', login);
router.post('/send-otp', otpRateLimiter, sendOtp);
router.post('/login-otp', loginWithOtp);
router.post('/forgot-password', forgotPassword);
router.get('/me', authenticateToken, getMe);
router.post('/refresh', refreshToken);
router.post('/logout', logout);
// router.post('/firebase-login', decryptRequest, loginWithFirebase); // Temporarily Disabled

module.exports = router;
