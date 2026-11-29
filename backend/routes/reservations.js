const router = require('express').Router();
const mongoose = require('mongoose');
const Reservation = require('../models/Reservation');

// In-memory fallback
const memoryReservations = [];

const isMongoConnected = () => mongoose.connection && mongoose.connection.readyState === 1;

// GET /api/reservations
router.get('/', async (req, res) => {
  try {
    const { email, userId, restaurantId } = req.query;
    const filter = {};
    if (email) filter.customerEmail = email.toLowerCase().trim();
    if (userId) filter.userId = userId;
    if (restaurantId) filter.restaurantId = restaurantId;

    if (isMongoConnected()) {
      const reservations = await Reservation.find(filter).sort({ createdAt: -1 });
      return res.json(reservations);
    } else {
      let filtered = [...memoryReservations];
      if (email) {
        filtered = filtered.filter(r => r.customerEmail.toLowerCase() === email.toLowerCase().trim());
      }
      if (userId) {
        filtered = filtered.filter(r => r.userId === userId);
      }
      if (restaurantId) {
        filtered = filtered.filter(r => r.restaurantId === restaurantId);
      }
      return res.json(filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    }
  } catch (err) {
    console.error('Error fetching reservations:', err);
    return res.status(500).json({ message: 'Error fetching reservations: ' + err.message });
  }
});

// POST /api/reservations
router.post('/', async (req, res) => {
  try {
    const {
      restaurantId,
      restaurantName,
      userId,
      customerName,
      customerEmail,
      customerPhone,
      date,
      time,
      guests,
      specialRequests
    } = req.body;

    if (!restaurantId || !restaurantName || !customerName || !customerEmail || !customerPhone || !date || !time) {
      return res.status(400).json({ message: 'Please provide all required fields (restaurant, name, email, phone, date, time)' });
    }

    const guestCount = parseInt(guests, 10) || 2;
    if (guestCount < 1 || guestCount > 20) {
      return res.status(400).json({ message: 'Number of guests must be between 1 and 20' });
    }

    if (isMongoConnected()) {
      const newReservation = new Reservation({
        restaurantId,
        restaurantName,
        userId: userId || null,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim().toLowerCase(),
        customerPhone: customerPhone.trim(),
        date,
        time,
        guests: guestCount,
        specialRequests: specialRequests ? specialRequests.trim() : '',
        status: 'confirmed'
      });

      const saved = await newReservation.save();
      console.log('Saved new table reservation to MongoDB Atlas (visible in Compass):', saved.restaurantName, 'for', saved.customerName);
      return res.status(201).json({
        message: 'Table reserved successfully!',
        reservation: saved
      });
    } else {
      const saved = {
        _id: 'mem_res_' + Date.now(),
        restaurantId,
        restaurantName,
        userId: userId || null,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim().toLowerCase(),
        customerPhone: customerPhone.trim(),
        date,
        time,
        guests: guestCount,
        specialRequests: specialRequests ? specialRequests.trim() : '',
        status: 'confirmed',
        createdAt: new Date().toISOString()
      };
      memoryReservations.unshift(saved);
      return res.status(201).json({
        message: 'Table reserved successfully! (In-memory fallback)',
        reservation: saved
      });
    }
  } catch (err) {
    console.error('Error creating reservation:', err);
    return res.status(500).json({ message: 'Failed to create reservation: ' + err.message });
  }
});

// DELETE /api/reservations/:id (Cancel)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (isMongoConnected()) {
      const deleted = await Reservation.findByIdAndDelete(id);
      if (!deleted) {
        return res.status(404).json({ message: 'Reservation not found' });
      }
      return res.json({ message: 'Reservation cancelled successfully' });
    } else {
      const idx = memoryReservations.findIndex(r => r._id === id);
      if (idx === -1) {
        return res.status(404).json({ message: 'Reservation not found' });
      }
      memoryReservations.splice(idx, 1);
      return res.json({ message: 'Reservation cancelled successfully' });
    }
  } catch (err) {
    console.error('Error deleting reservation:', err);
    return res.status(500).json({ message: 'Failed to cancel reservation: ' + err.message });
  }
});

module.exports = router;
