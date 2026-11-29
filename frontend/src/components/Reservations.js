import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { RESERVATIONS_API } from '../api';
import { useAuth } from '../context/AuthContext';

function Reservations() {
  const { user, openAuth } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [guestEmail, setGuestEmail] = useState('');

  const fetchReservations = async (emailToQuery) => {
    setLoading(true);
    setError('');
    try {
      const email = emailToQuery || (user ? user.email : '');
      const queryParam = email ? `?email=${encodeURIComponent(email)}` : '';
      const res = await axios.get(`${RESERVATIONS_API}${queryParam}`);
      setReservations(res.data);
    } catch (err) {
      console.error(err);
      setError('Could not load reservations. Please check backend connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.email) {
      fetchReservations(user.email);
    } else {
      fetchReservations();
    }
  }, [user]);

  const handleCancel = async (id, restaurantName, date) => {
    if (!window.confirm(`Are you sure you want to cancel your table reservation at "${restaurantName}" on ${date}?`)) {
      return;
    }

    try {
      await axios.delete(`${RESERVATIONS_API}/${id}`);
      setReservations(prev => prev.filter(r => (r._id !== id && r.id !== id)));
    } catch (err) {
      console.error(err);
      alert('Failed to cancel reservation.');
    }
  };

  const handleEmailSearch = (e) => {
    e.preventDefault();
    if (!guestEmail.trim()) return;
    fetchReservations(guestEmail.trim());
  };

  return (
    <div className="page-wrapper">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <span>Ready to Eat</span>
        <span className="crumb-sep">/</span>
        <span className="crumb-current">My Reservations</span>
      </nav>

      <div className="page-header-row">
        <div>
          <h1 className="page-title">Table Reservations</h1>
          <p className="page-subtitle">
            {user
              ? `Showing confirmed reservations for ${user.name} (${user.email})`
              : 'View, search, and manage your booked dining tables across Kathmandu'}
          </p>
        </div>
        <Link to="/" className="btn btn-primary">Browse Restaurants</Link>
      </div>

      {!user && (
        <div className="guest-lookup-card">
          <div className="guest-lookup-text">
            <strong>Have an account?</strong>{' '}
            <span>Sign in to automatically sync your table bookings, or search by your email address.</span>
          </div>
          <div className="guest-lookup-actions">
            <button type="button" className="btn btn-outline-sm" onClick={() => openAuth('login')}>
              Sign In
            </button>
            <form onSubmit={handleEmailSearch} className="email-lookup-form">
              <input
                type="email"
                placeholder="Find booking by email..."
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                className="lookup-input"
              />
              <button type="submit" className="btn btn-outline-sm">Search</button>
            </form>
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert-error">
          <p>{error}</p>
          <button onClick={() => fetchReservations()} className="btn btn-outline-sm" style={{ marginTop: '8px' }}>Retry</button>
        </div>
      )}

      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading table bookings...</p>
        </div>
      ) : reservations.length === 0 ? (
        <div className="empty-state">
          <h3>No Reservations Found</h3>
          <p>There are no active dining reservations recorded yet.</p>
          <Link to="/" className="btn btn-primary" style={{ marginTop: '16px' }}>
            Explore Kathmandu Restaurants
          </Link>
        </div>
      ) : (
        <div className="reservations-grid">
          {reservations.map((res) => {
            const resId = res._id || res.id;
            return (
              <div key={resId} className="reservation-card">
                <div className="reservation-card-header">
                  <div>
                    <h3 className="res-restaurant-name">{res.restaurantName}</h3>
                    <span className="res-status-pill">Confirmed</span>
                  </div>
                  <button
                    onClick={() => handleCancel(resId, res.restaurantName, res.date)}
                    className="btn-cancel-link"
                  >
                    Cancel Booking
                  </button>
                </div>

                <div className="reservation-card-details">
                  <div className="res-detail-item">
                    <span className="detail-label">Date & Time</span>
                    <span className="detail-value">{res.date} at {res.time}</span>
                  </div>
                  <div className="res-detail-item">
                    <span className="detail-label">Party Size</span>
                    <span className="detail-value">{res.guests} {res.guests === 1 ? 'Guest' : 'Guests'}</span>
                  </div>
                  <div className="res-detail-item">
                    <span className="detail-label">Guest Contact</span>
                    <span className="detail-value">{res.customerName} &middot; {res.customerPhone}</span>
                  </div>
                  <div className="res-detail-item">
                    <span className="detail-label">Confirmation Email</span>
                    <span className="detail-value">{res.customerEmail}</span>
                  </div>
                  {res.specialRequests && (
                    <div className="res-detail-item res-detail-full">
                      <span className="detail-label">Special Requests</span>
                      <span className="detail-value">&ldquo;{res.specialRequests}&rdquo;</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Reservations;
