// routes/user.js
const express = require('express');
const { body, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const EmailVerification = require('email-verification');

const router = express.Router();
const JWT_SECRET = 'your_secret_key'; // Replace with environment variable
const emailVerification = new EmailVerification({
  dbConnectionUri: 'mongodb://127.0.0.1:27017/lab4',
});

// Register User
router.post(
  '/register',
  [
    body('email').isEmail().withMessage('Enter a valid email address'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('nickname').notEmpty().withMessage('Nickname is required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password, nickname } = req.body;

    try {
      const existingUser = await User.findOne({ email });
      if (existingUser) return res.status(400).json({ message: 'Email already exists' });

      const user = new User({ email, password, nickname });
      await user.save();

      // Send verification email
      emailVerification.sendVerificationEmail(user.email, user._id.toString());
      res.status(201).json({ message: 'User registered. Check email for verification.' });
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// Verify Email
router.get('/verify-email/:token', async (req, res) => {
  try {
    const { token } = req.params;
    const isValid = await emailVerification.verifyEmail(token);

    if (!isValid) return res.status(400).json({ message: 'Invalid or expired token' });

    await User.updateOne({ _id: isValid.userId }, { isVerified: true });
    res.status(200).json({ message: 'Email verified successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Login User
router.post(
  '/login',
  [body('email').isEmail().withMessage('Enter a valid email address')],
  async (req, res) => {
    const { email, password } = req.body;

    try {
      const user = await User.findOne({ email });
      if (!user) return res.status(404).json({ message: 'User not found' });

      if (user.isDisabled)
        return res.status(403).json({ message: 'Account disabled. Contact administrator.' });

      if (!user.isVerified) return res.status(403).json({ message: 'Email not verified.' });

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

      const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '1h' });
      res.status(200).json({ token, nickname: user.nickname });
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// Update Password
router.put(
  '/update-password',
  [
    body('email').isEmail().withMessage('Enter a valid email address'),
    body('oldPassword').notEmpty().withMessage('Old password is required'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
  ],
  async (req, res) => {
    const { email, oldPassword, newPassword } = req.body;

    try {
      const user = await User.findOne({ email });
      if (!user) return res.status(404).json({ message: 'User not found' });

      const isMatch = await bcrypt.compare(oldPassword, user.password);
      if (!isMatch) return res.status(401).json({ message: 'Old password is incorrect' });

      user.password = newPassword;
      await user.save();
      res.status(200).json({ message: 'Password updated successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  }
);

module.exports = router;
