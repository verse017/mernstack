const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '../backend/.env') });
require('dotenv').config({ path: path.join(__dirname, '../.env') });
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

// Cached database connection for Vercel serverless environment
let isConnected = false;

async function connectToDatabase() {
  if (isConnected && mongoose.connection.readyState === 1) {
    return;
  }

  const uri = process.env.ATLAS_URI;
  if (!uri || uri.includes('<db_password>') || uri.includes('YOUR_PASSWORD')) {
    console.warn('Vercel serverless: ATLAS_URI missing or contains placeholder.');
    return;
  }

  try {
    const db = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = db.connections[0].readyState === 1;
    console.log('Vercel serverless: Connected to MongoDB Atlas');

    // Run seed if database is empty
    try {
      const Restaurant = require('../backend/models/Restaurant');
      const User = require('../backend/models/User');
      const Reservation = require('../backend/models/Reservation');
      const seedData = require('../backend/seedData');
      const { hashPassword } = require('../backend/utils/auth');

      const count = await Restaurant.countDocuments();
      if (count === 0) {
        await Restaurant.insertMany(seedData);
        console.log('Seeded restaurants into Atlas');
      }

      if (await User.countDocuments() === 0) {
        await new User({
          name: 'Demo Diner',
          email: 'diner@example.com',
          password: hashPassword('password123'),
          phone: '+977 9801234567'
        }).save();
      }

      if (await Reservation.countDocuments() === 0) {
        const first = await Restaurant.findOne();
        const demoUser = await User.findOne();
        if (first) {
          await new Reservation({
            restaurantId: first._id.toString(),
            restaurantName: first.name,
            userId: demoUser ? demoUser._id.toString() : null,
            customerName: 'Demo Diner',
            customerEmail: 'diner@example.com',
            customerPhone: '+977 9801234567',
            date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
            time: '19:30',
            guests: 2,
            specialRequests: 'Window table',
            status: 'confirmed'
          }).save();
        }
      }
    } catch (seedErr) {
      console.log('Seed notice:', seedErr.message);
    }
  } catch (err) {
    console.error('Vercel serverless MongoDB connection error:', err.message);
  }
}

// Middleware: connect to MongoDB before handling any request
app.use(async (req, res, next) => {
  await connectToDatabase();
  next();
});

// Mount routes on BOTH /api/* and /* so requests match regardless of rewrite prefix
const restaurantsRouter = require('../backend/routes/restaurants');
const reservationsRouter = require('../backend/routes/reservations');
const authRouter = require('../backend/routes/auth');

app.use('/api/restaurants', restaurantsRouter);
app.use('/restaurants', restaurantsRouter);

app.use('/api/reservations', reservationsRouter);
app.use('/reservations', reservationsRouter);

app.use('/api/auth', authRouter);
app.use('/auth', authRouter);

// Health check endpoint
app.get(['/api/health', '/health'], (req, res) => {
  res.json({
    status: 'ok',
    environment: 'vercel-serverless',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

app.get(['/api', '/api/'], (req, res) => {
  res.json({ status: 'API is running' });
});

module.exports = app;
