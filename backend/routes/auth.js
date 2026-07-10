const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { registerSchema, loginSchema, validate } = require('../middleware/validators');
require('dotenv').config();

// Register route — with Zod validation
router.post('/register', validate(registerSchema), async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    // Check for existing user
    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });
    if (existingUser) {
      const field = existingUser.email === email ? 'email' : 'username';
      req.log.warn({ email, field }, 'Registration rejected — duplicate account');
      return res.status(409).json({
        error: `An account with that ${field} already exists`,
      });
    }

    const user = new User({ username, email, password });
    await user.save();

    req.log.info({ userId: user._id, email }, 'User registered successfully');
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    next(err);
  }
});

// Login route — with Zod validation
router.post('/login', validate(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      req.log.warn({ email }, 'Login failed — user not found');
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      req.log.warn({ email, userId: user._id }, 'Login failed — wrong password');
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: '1d',
    });

    req.log.info({ userId: user._id, email }, 'User logged in successfully');

    // Return token + user info (without password)
    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
