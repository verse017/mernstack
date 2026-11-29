const router = require('express').Router();
const mongoose = require('mongoose');
const User = require('../models/User');
const { hashPassword, verifyPassword, generateToken, verifyToken } = require('../utils/auth');

// In-memory fallback for users if MongoDB is unreachable
const memoryUsers = [];

const isMongoConnected = () => mongoose.connection && mongoose.connection.readyState === 1;

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const hashedPassword = hashPassword(password);

    if (isMongoConnected()) {
      const existingUser = await User.findOne({ email: cleanEmail });
      if (existingUser) {
        return res.status(400).json({ message: 'An account with this email already exists' });
      }

      const newUser = new User({
        name: name.trim(),
        email: cleanEmail,
        password: hashedPassword,
        phone: phone ? phone.trim() : ''
      });

      const savedUser = await newUser.save();
      console.log('Saved new user to MongoDB Atlas (visible in Compass):', savedUser.email);
      const token = generateToken({ id: savedUser._id, email: savedUser.email, name: savedUser.name });

      return res.status(201).json({
        message: 'Account created successfully',
        token,
        user: {
          id: savedUser._id,
          name: savedUser.name,
          email: savedUser.email,
          phone: savedUser.phone
        }
      });
    } else {
      // Memory fallback
      const exists = memoryUsers.find(u => u.email === cleanEmail);
      if (exists) {
        return res.status(400).json({ message: 'An account with this email already exists' });
      }

      const fallbackUser = {
        id: 'mem_user_' + Date.now(),
        name: name.trim(),
        email: cleanEmail,
        password: hashedPassword,
        phone: phone ? phone.trim() : ''
      };
      memoryUsers.push(fallbackUser);

      const token = generateToken({ id: fallbackUser.id, email: fallbackUser.email, name: fallbackUser.name });
      return res.status(201).json({
        message: 'Account created successfully (temporary session)',
        token,
        user: {
          id: fallbackUser.id,
          name: fallbackUser.name,
          email: fallbackUser.email,
          phone: fallbackUser.phone
        }
      });
    }
  } catch (err) {
    console.error('Signup error:', err);
    return res.status(500).json({ message: 'Error creating account: ' + err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const cleanEmail = email.trim().toLowerCase();

    if (isMongoConnected()) {
      const user = await User.findOne({ email: cleanEmail });
      if (!user) {
        return res.status(400).json({ message: 'Invalid email or password' });
      }

      const isValid = verifyPassword(password, user.password);
      if (!isValid) {
        return res.status(400).json({ message: 'Invalid email or password' });
      }

      const token = generateToken({ id: user._id, email: user.email, name: user.name });
      return res.json({
        message: 'Logged in successfully',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone
        }
      });
    } else {
      // Memory fallback
      const user = memoryUsers.find(u => u.email === cleanEmail);
      if (!user || !verifyPassword(password, user.password)) {
        return res.status(400).json({ message: 'Invalid email or password' });
      }

      const token = generateToken({ id: user.id, email: user.email, name: user.name });
      return res.json({
        message: 'Logged in successfully',
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone
        }
      });
    }
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Error logging in: ' + err.message });
  }
});

// GET /api/auth/me
router.get('/me', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not logged in' });
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ message: 'Session expired, please log in again' });
  }

  return res.json({ user: decoded });
});

module.exports = router;
