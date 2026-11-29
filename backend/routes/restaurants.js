const router = require('express').Router();
const mongoose = require('mongoose');
const Restaurant = require('../models/Restaurant');
const seedData = require('../seedData');

// In-memory fallback storage in case MongoDB is disconnected/offline
let memoryStorage = seedData.map((item, index) => ({
  _id: 'local_' + (index + 1),
  ...item,
  createdAt: new Date().toISOString()
}));

const isMongoConnected = () => mongoose.connection && mongoose.connection.readyState === 1;

// Helper to fill in default Google Maps metadata if older docs in DB are missing it
const normalizeRestaurant = (doc) => {
  const plain = doc.toObject ? doc.toObject() : { ...doc };
  if (!plain.avgPrice) plain.avgPrice = 'Rs. 1,200 for two';
  if (!plain.busyHours) plain.busyHours = 'Usually busy 7:00 PM – 9:00 PM';
  if (!plain.openingHours) plain.openingHours = '11:00 AM – 10:00 PM';
  if (!plain.phone) plain.phone = '+977 1-4250000';
  if (!plain.mapsUrl) {
    plain.mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(plain.name + ' ' + plain.location)}`;
  }
  if (!plain.reviews || plain.reviews.length === 0) {
    plain.reviews = [
      {
        author: 'Verified Diner',
        rating: plain.rating || 4.5,
        comment: 'Great ambience, wonderful cuisine, and attentive service.',
        date: '2026-11-10'
      }
    ];
  }
  return plain;
};

// GET all restaurants
router.route('/').get(async (req, res) => {
  try {
    if (isMongoConnected()) {
      const count = await Restaurant.countDocuments();
      if (count === 0) {
        await Restaurant.insertMany(seedData);
      }
      const restaurants = await Restaurant.find().sort({ createdAt: -1 });
      return res.json(restaurants.map(normalizeRestaurant));
    } else {
      return res.json(memoryStorage);
    }
  } catch (err) {
    console.error('Error in GET /:', err.message);
    return res.json(memoryStorage);
  }
});

// GET recommendations (rating >= 4.0)
router.route('/recommendations').get(async (req, res) => {
  try {
    if (isMongoConnected()) {
      const count = await Restaurant.countDocuments();
      if (count === 0) {
        await Restaurant.insertMany(seedData);
      }
      const restaurants = await Restaurant.find({ rating: { $gte: 4 } }).sort({ rating: -1 });
      return res.json(restaurants.map(normalizeRestaurant));
    } else {
      const filtered = memoryStorage
        .filter(r => Number(r.rating) >= 4)
        .sort((a, b) => Number(b.rating) - Number(a.rating));
      return res.json(filtered);
    }
  } catch (err) {
    console.error('Error in GET /recommendations:', err.message);
    const filtered = memoryStorage
      .filter(r => Number(r.rating) >= 4)
      .sort((a, b) => Number(b.rating) - Number(a.rating));
    return res.json(filtered);
  }
});

// GET single restaurant by ID
router.route('/:id').get(async (req, res) => {
  try {
    const { id } = req.params;
    if (isMongoConnected() && mongoose.Types.ObjectId.isValid(id)) {
      const restaurant = await Restaurant.findById(id);
      if (restaurant) {
        return res.json(normalizeRestaurant(restaurant));
      }
    }
    const found = memoryStorage.find(r => r._id === id || r.id === id);
    if (found) {
      return res.json(found);
    }
    return res.status(404).json({ message: 'Restaurant not found' });
  } catch (err) {
    console.error('Error in GET /:id', err.message);
    const found = memoryStorage.find(r => r._id === req.params.id || r.id === req.params.id);
    if (found) return res.json(found);
    return res.status(500).json({ message: 'Error retrieving restaurant' });
  }
});

// POST add restaurant handler
const handleAddRestaurant = async (req, res) => {
  const { name, cuisine, location, rating, description, image, avgPrice, busyHours, openingHours, phone } = req.body;

  if (!name || !cuisine || !location || !rating) {
    return res.status(400).json({ message: 'Name, cuisine, location, and rating are required.' });
  }

  const numRating = Number(rating);
  if (isNaN(numRating) || numRating < 1 || numRating > 5) {
    return res.status(400).json({ message: 'Rating must be a number between 1 and 5.' });
  }

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name.trim() + ' ' + location.trim())}`;

  const payload = {
    name: name.trim(),
    cuisine: cuisine.trim(),
    location: location.trim(),
    rating: numRating,
    description: description ? description.trim() : '',
    image: image ? image.trim() : '',
    avgPrice: avgPrice ? avgPrice.trim() : 'Rs. 1,000 for two',
    busyHours: busyHours ? busyHours.trim() : 'Usually busy 7:00 PM – 9:00 PM',
    openingHours: openingHours ? openingHours.trim() : '11:00 AM – 10:00 PM',
    phone: phone ? phone.trim() : '+977 1-4000000',
    mapsUrl,
    reviews: [
      {
        author: 'Verified Diner',
        rating: numRating,
        comment: 'Great dining spot in Kathmandu Valley!',
        date: new Date().toISOString().split('T')[0]
      }
    ]
  };

  try {
    if (isMongoConnected()) {
      const newRestaurant = new Restaurant(payload);
      const saved = await newRestaurant.save();
      return res.status(201).json(saved);
    } else {
      const saved = {
        _id: 'local_' + Date.now(),
        ...payload,
        createdAt: new Date().toISOString()
      };
      memoryStorage.unshift(saved);
      return res.status(201).json(saved);
    }
  } catch (err) {
    console.error('Error saving restaurant:', err.message);
    return res.status(500).json({ message: 'Failed to add restaurant: ' + err.message });
  }
};

router.route('/').post(handleAddRestaurant);
router.route('/add').post(handleAddRestaurant);

// PUT / POST edit restaurant handler
const handleUpdateRestaurant = async (req, res) => {
  const { id } = req.params;
  const { name, cuisine, location, rating, description, image, avgPrice, busyHours, openingHours, phone } = req.body;

  if (!name || !cuisine || !location || !rating) {
    return res.status(400).json({ message: 'Name, cuisine, location, and rating are required.' });
  }

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name.trim() + ' ' + location.trim())}`;

  try {
    if (isMongoConnected()) {
      const restaurant = await Restaurant.findById(id);
      if (!restaurant) {
        return res.status(404).json({ message: 'Restaurant not found' });
      }

      restaurant.name = name.trim();
      restaurant.cuisine = cuisine.trim();
      restaurant.location = location.trim();
      restaurant.rating = Number(rating);
      restaurant.description = description ? description.trim() : '';
      restaurant.image = image ? image.trim() : '';
      restaurant.avgPrice = avgPrice ? avgPrice.trim() : restaurant.avgPrice;
      restaurant.busyHours = busyHours ? busyHours.trim() : restaurant.busyHours;
      restaurant.openingHours = openingHours ? openingHours.trim() : restaurant.openingHours;
      restaurant.phone = phone ? phone.trim() : restaurant.phone;
      restaurant.mapsUrl = mapsUrl;

      const updated = await restaurant.save();
      return res.json(updated);
    } else {
      const index = memoryStorage.findIndex(r => r._id === id);
      if (index === -1) {
        return res.status(404).json({ message: 'Restaurant not found' });
      }
      memoryStorage[index] = {
        ...memoryStorage[index],
        name: name.trim(),
        cuisine: cuisine.trim(),
        location: location.trim(),
        rating: Number(rating),
        description: description ? description.trim() : '',
        image: image ? image.trim() : '',
        avgPrice: avgPrice ? avgPrice.trim() : memoryStorage[index].avgPrice,
        busyHours: busyHours ? busyHours.trim() : memoryStorage[index].busyHours,
        openingHours: openingHours ? openingHours.trim() : memoryStorage[index].openingHours,
        phone: phone ? phone.trim() : memoryStorage[index].phone,
        mapsUrl
      };
      return res.json(memoryStorage[index]);
    }
  } catch (err) {
    console.error('Error updating restaurant:', err.message);
    return res.status(500).json({ message: 'Failed to update restaurant: ' + err.message });
  }
};

router.route('/:id').put(handleUpdateRestaurant);
router.route('/update/:id').post(handleUpdateRestaurant);
router.route('/update/:id').put(handleUpdateRestaurant);

// DELETE restaurant
router.route('/:id').delete(async (req, res) => {
  const { id } = req.params;
  try {
    if (isMongoConnected()) {
      await Restaurant.findByIdAndDelete(id);
      return res.json({ message: 'Restaurant deleted.' });
    } else {
      memoryStorage = memoryStorage.filter(r => r._id !== id);
      return res.json({ message: 'Restaurant deleted.' });
    }
  } catch (err) {
    console.error('Error deleting restaurant:', err.message);
    return res.status(500).json({ message: 'Failed to delete restaurant: ' + err.message });
  }
});

module.exports = router;
