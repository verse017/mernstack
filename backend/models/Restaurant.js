const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const reviewSchema = new Schema({
  author: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  date: { type: String, default: () => new Date().toISOString().split('T')[0] }
});

const restaurantSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  cuisine: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  description: {
    type: String,
    trim: true
  },
  image: {
    type: String,
    trim: true,
    default: ''
  },
  avgPrice: {
    type: String,
    default: 'Rs. 1,000 for two'
  },
  busyHours: {
    type: String,
    default: 'Usually busy 7:00 PM – 9:00 PM'
  },
  openingHours: {
    type: String,
    default: '11:00 AM – 10:00 PM'
  },
  phone: {
    type: String,
    default: '+977 1-4000000'
  },
  mapsUrl: {
    type: String,
    default: ''
  },
  reviews: [reviewSchema]
}, {
  timestamps: true,
});

const Restaurant = mongoose.model('Restaurant', restaurantSchema);

module.exports = Restaurant;
