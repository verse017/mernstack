const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');

// Ensure .env is loaded regardless of whether the server is started from root or backend
require('dotenv').config({ path: path.join(__dirname, '.env') });
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const uri = process.env.ATLAS_URI;
if (uri && !uri.includes('<db_password>') && !uri.includes('YOUR_PASSWORD') && !uri.includes('your_password')) {
  mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
    .then(async () => {
      console.log('MongoDB database connection established successfully');
      try {
        const Restaurant = require('./models/Restaurant');
        const User = require('./models/User');
        const Reservation = require('./models/Reservation');
        const { hashPassword } = require('./utils/auth');
        const seedData = require('./seedData');

        const count = await Restaurant.countDocuments();
        if (count === 0) {
          await Restaurant.insertMany(seedData);
          console.log('Seeded initial 10 Kathmandu restaurants with Google Maps metadata into MongoDB');
        }

        // Ensure users collection exists in Compass
        const userCount = await User.countDocuments();
        let seededUserId = null;
        if (userCount === 0) {
          const sampleUser = new User({
            name: 'Demo Diner',
            email: 'diner@example.com',
            password: hashPassword('password123'),
            phone: '+977 9801234567'
          });
          const savedUser = await sampleUser.save();
          seededUserId = savedUser._id;
          console.log('Seeded initial demo user into Compass (diner@example.com / password123)');
        }

        // Ensure reservations collection exists in Compass
        const resCount = await Reservation.countDocuments();
        if (resCount === 0) {
          const firstRest = await Restaurant.findOne();
          if (firstRest) {
            const sampleRes = new Reservation({
              restaurantId: firstRest._id.toString(),
              restaurantName: firstRest.name,
              userId: seededUserId ? seededUserId.toString() : null,
              customerName: 'Demo Diner',
              customerEmail: 'diner@example.com',
              customerPhone: '+977 9801234567',
              date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
              time: '19:30',
              guests: 2,
              specialRequests: 'Window table reservation',
              status: 'confirmed'
            });
            await sampleRes.save();
            console.log('Seeded initial table reservation into Compass');
          }
        }
      } catch (seedErr) {
        console.log('Seed check notice:', seedErr.message);
      }
    })
    .catch(err => {
      console.warn('MongoDB connection note:', err.message);
      console.warn('Server running with in-memory storage fallback.');
    });
} else {
  console.log('Running with local in-memory storage (Set ATLAS_URI in .env to connect to MongoDB)');
}

// Routes
const restaurantsRouter = require('./routes/restaurants');
const reservationsRouter = require('./routes/reservations');
const authRouter = require('./routes/auth');

app.use('/api/restaurants', restaurantsRouter);
app.use('/api/reservations', reservationsRouter);
app.use('/api/auth', authRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'in-memory fallback'
  });
});

app.listen(port, () => {
  console.log(`Server is running on port: ${port}`);
});
