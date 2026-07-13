const express = require('express');
const { register, login, sendOTP, verifyOTP } = require('../controllers/authController');

const router = express.Router();

// 📁 Route mapping for User Authentication
router.post('/register', register);
router.post('/login', login);

// OTP Login Endpoints
router.post('/otp-login', sendOTP);
router.post('/otp-verify', verifyOTP);

module.exports = router;
