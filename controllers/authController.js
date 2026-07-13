const User = require('../models/User');

// @desc    Register User
// @route   POST /api/v1/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role
    });

    // Create token
    const token = user.getSignedJwtToken();

    res.status(201).json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Login User
// @route   POST /api/v1/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate email & password inputs
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide an email and password' });
    }

    // Check for user (and explicitly select password since it's hidden by default)
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Create token
    const token = user.getSignedJwtToken();

    res.status(200).json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
// Local variable temporarily memory mein OTP store karne ke liye (Production mein Redis ya DB use hota hai)
let otpCache = {};

// @desc    Generate and Send OTP to Phone Number
// @route   POST /api/v1/auth/otp-login
// @access  Public
exports.sendOTP = async (req, res) => {
  try {
    const { phoneNumber } = req.body;

    if (!phoneNumber || phoneNumber.length < 10) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid 10-digit phone number"
      });
    }

    // 6-Digit random OTP generator logic
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Memory mein save kar rahe hain 5 minutes ke liye expires set karke
    otpCache[phoneNumber] = {
      otp,
      expiresAt: Date.now() + 5 * 60 * 1000 // 5 Mins validity
    };

    // Yahan Console par print kar rahe hain taaki hum Termux se testing ke waqt dekh sakein
    console.log(`[SMS Gateway Mock] OTP for ${phoneNumber} is: ${otp}`);

    res.status(200).json({
      success: true,
      message: `OTP sent successfully to ${phoneNumber} (Check backend console for OTP code)`
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Verify OTP and Log User In
// @route   POST /api/v1/auth/otp-verify
// @access  Public
exports.verifyOTP = async (req, res) => {
  try {
    const { phoneNumber, otp } = req.body;

    if (!phoneNumber || !otp) {
      return res.status(400).json({
        success: false,
        message: "Please provide phone number and OTP"
      });
    }

    const cachedData = otpCache[phoneNumber];

    if (!cachedData) {
      return res.status(400).json({
        success: false,
        message: "OTP request not found or expired. Please resend OTP."
      });
    }

    if (Date.now() > cachedData.expiresAt) {
      delete otpCache[phoneNumber];
      return res.status(400).json({
        success: false,
        message: "OTP has expired"
      });
    }

    if (cachedData.otp !== otp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP code entered"
      });
    }

    // Success hone par cache clear karenge
    delete otpCache[phoneNumber];

    // JWT Token integration mock or response status
    res.status(200).json({
      success: true,
      message: "Authentication successful! User logged in via OTP.",
      token: "mock-jwt-token-authenticated-session"
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};
