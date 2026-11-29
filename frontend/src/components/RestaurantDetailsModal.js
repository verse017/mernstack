import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { RESERVATIONS_API } from '../api';
import { useAuth } from '../context/AuthContext';

const POPULAR_SLOTS = ['12:30', '13:00', '18:30', '19:00', '19:30', '20:00', '20:30'];

function RatingBubbles({ score }) {
  const num = Math.min(5, Math.max(0, parseFloat(score) || 0));
  const fullCount = Math.floor(num);
  const hasHalf = (num - fullCount) >= 0.3;

  return (
    <div className="ta-bubble-rating">
      <span className="ta-bubbles">
        {[1, 2, 3, 4, 5].map((index) => {
          let bubbleClass = 'ta-bubble-empty';
          if (index <= fullCount) {
            bubbleClass = 'ta-bubble-full';
          } else if (index === fullCount + 1 && hasHalf) {
            bubbleClass = 'ta-bubble-half';
          }
          return <span key={index} className={`ta-bubble ${bubbleClass}`} />;
        })}
      </span>
      <span className="ta-rating-score">{num.toFixed(1)} / 5.0</span>
    </div>
  );
}

function RestaurantDetailsModal({ restaurant, onClose, onReservationSuccess }) {
  const { user } = useAuth();

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultDate = tomorrow.toISOString().split('T')[0];

  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState('19:30');
  const [guests, setGuests] = useState(2);
  const [customerName, setCustomerName] = useState(user ? user.name : '');
  const [customerEmail, setCustomerEmail] = useState(user ? user.email : '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [specialRequests, setSpecialRequests] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    if (user) {
      if (!customerName) setCustomerName(user.name || '');
      if (!customerEmail) setCustomerEmail(user.email || '');
      if (!customerPhone) setCustomerPhone(user.phone || '');
    }
  }, [user]);

  if (!restaurant) return null;

  const handleBooking = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        restaurantId: restaurant._id || restaurant.id,
        restaurantName: restaurant.name,
        userId: user ? (user.id || user._id) : null,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerPhone: customerPhone.trim(),
        date,
        time,
        guests: Number(guests),
        specialRequests: specialRequests.trim()
      };

      const res = await axios.post(RESERVATIONS_API, payload);
      setSuccess(res.data.reservation);
      if (onReservationSuccess) {
        onReservationSuccess(res.data.reservation);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Could not complete reservation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-dialog modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="modal-category">{restaurant.cuisine} &middot; {restaurant.location}</span>
            <h2 className="modal-title">{restaurant.name}</h2>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">
            &times;
          </button>
        </div>

        <div className="details-modal-body">
          <div className="restaurant-detail-hero">
            {restaurant.image && (
              <div className="hero-img-wrap">
                <img
                  src={restaurant.image}
                  alt={restaurant.name}
                  className="details-hero-img"
                />
              </div>
            )}

            <div className="details-quick-meta">
              <div className="meta-stat-item">
                <span className="meta-label">Overall Rating</span>
                <RatingBubbles score={restaurant.rating} />
              </div>
              <div className="meta-stat-item">
                <span className="meta-label">Price Range</span>
                <span className="meta-value">{restaurant.avgPrice || 'Rs. 1,200 for two'}</span>
              </div>
              <div className="meta-stat-item">
                <span className="meta-label">Hours</span>
                <span className="meta-value">{restaurant.openingHours || '11:00 AM – 10:00 PM'}</span>
              </div>
              <div className="meta-stat-item">
                <span className="meta-label">Telephone</span>
                <span className="meta-value">{restaurant.phone || '+977 1-4250000'}</span>
              </div>
            </div>
          </div>

          <div className="ta-busy-callout-lg">
            <span className="ta-status-dot"></span>
            <div>
              <strong>Google Maps Popular Times: </strong>
              <span>{restaurant.busyHours || 'Peak rush usually between 7:00 PM and 9:00 PM'}</span>
            </div>
            {restaurant.mapsUrl && (
              <a
                href={restaurant.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline-sm"
                style={{ marginLeft: 'auto' }}
              >
                View on Google Maps
              </a>
            )}
          </div>

          <p className="details-description">{restaurant.description}</p>

          <div className="details-grid-sections">
            {/* Reviews Column */}
            <div className="reviews-section">
              <div className="section-title-row">
                <h3 className="section-heading">Verified Diner Reviews</h3>
                <span className="reviews-count-badge">
                  {restaurant.reviews ? restaurant.reviews.length : 0} reviews
                </span>
              </div>

              {restaurant.reviews && restaurant.reviews.length > 0 ? (
                <div className="reviews-list">
                  {restaurant.reviews.map((rev, idx) => (
                    <div key={idx} className="review-card">
                      <div className="review-header">
                        <span className="review-author">{rev.author}</span>
                        <RatingBubbles score={rev.rating} />
                      </div>
                      <p className="review-text">&ldquo;{rev.comment}&rdquo;</p>
                      {rev.date && <span className="review-date">{rev.date}</span>}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-reviews-state">
                  <p>No customer reviews logged yet for this spot.</p>
                </div>
              )}
            </div>

            {/* Reservation Booking Column */}
            <div className="booking-section">
              <div className="section-title-row">
                <h3 className="section-heading">Reserve a Table</h3>
                <span className="instant-badge">Instant Confirmation</span>
              </div>

              {success ? (
                <div className="booking-success-box">
                  <div className="success-badge">Confirmed</div>
                  <h4>Table Reserved</h4>
                  <p className="success-summary">
                    Table reserved for <strong>{success.guests} guests</strong> on <strong>{success.date}</strong> at <strong>{success.time}</strong>.
                  </p>
                  <div className="ticket-meta-block">
                    <div><span className="t-label">Diner</span><span className="t-val">{success.customerName}</span></div>
                    <div><span className="t-label">Email</span><span className="t-val">{success.customerEmail}</span></div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline-sm btn-block"
                    onClick={() => setSuccess(null)}
                  >
                    Make Another Booking
                  </button>
                </div>
              ) : (
                <form onSubmit={handleBooking} className="booking-form">
                  {error && <div className="alert alert-error">{error}</div>}

                  <div className="form-group">
                    <label className="form-label">Reservation Date</label>
                    <input
                      type="date"
                      required
                      min={new Date().toISOString().split('T')[0]}
                      className="form-input"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Time Slot</label>
                    <div className="time-chips-group">
                      {POPULAR_SLOTS.map(slot => (
                        <button
                          key={slot}
                          type="button"
                          className={`time-chip ${time === slot ? 'active' : ''}`}
                          onClick={() => setTime(slot)}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Party Size</label>
                    <div className="guests-stepper">
                      {[1, 2, 3, 4, 5, 6, 8, 10].map(n => (
                        <button
                          key={n}
                          type="button"
                          className={`guest-chip ${guests === n ? 'active' : ''}`}
                          onClick={() => setGuests(n)}
                        >
                          {n} {n === 1 ? 'Guest' : 'Guests'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Diner Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Full Name"
                      className="form-input"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                    />
                  </div>

                  <div className="form-row-2">
                    <div className="form-group">
                      <label className="form-label">Email</label>
                      <input
                        type="email"
                        required
                        placeholder="diner@example.com"
                        className="form-input"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Phone</label>
                      <input
                        type="tel"
                        required
                        placeholder="+977 98..."
                        className="form-input"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Special Requests (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. Window table, anniversary, quiet corner"
                      className="form-input"
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary btn-block btn-book-submit"
                  >
                    {loading ? 'Confirming Reservation...' : 'Confirm Table Reservation'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RestaurantDetailsModal;
