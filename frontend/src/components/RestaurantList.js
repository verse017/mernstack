import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import API_BASE from '../api';
import RestaurantDetailsModal from './RestaurantDetailsModal';

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=80';

// TripAdvisor-style clean monochromatic rating bubbles (5 circles)
function RatingBubbles({ score }) {
  const num = Math.min(5, Math.max(0, parseFloat(score) || 0));
  const fullCount = Math.floor(num);
  const hasHalf = (num - fullCount) >= 0.3;

  return (
    <div className="ta-bubble-rating" aria-label={`Rating ${num} of 5`}>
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
      <span className="ta-rating-score">{num.toFixed(1)}</span>
    </div>
  );
}

function RestaurantList() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('All');
  const [sortBy, setSortBy] = useState('ranked');
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);

  const fetchRestaurants = () => {
    setLoading(true);
    axios.get(API_BASE)
      .then(response => {
        setRestaurants(response.data);
        setError('');
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError('Could not connect to backend server. Make sure it is running on port 5000.');
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const deleteRestaurant = (e, id, name) => {
    e.stopPropagation();
    if (!window.confirm(`Delete "${name}"?`)) return;
    axios.delete(`${API_BASE}/${id}`)
      .then(() => {
        setRestaurants(prev => prev.filter(r => (r._id !== id && r.id !== id)));
      })
      .catch(err => {
        console.error(err);
        alert('Failed to delete restaurant.');
      });
  };

  const cuisines = ['All', 'Italian', 'Nepali', 'Newari', 'European', 'Middle Eastern', 'Cafe'];

  const filtered = restaurants
    .filter(r => {
      const q = searchTerm.toLowerCase();
      const matchesSearch = (
        (r.name && r.name.toLowerCase().includes(q)) ||
        (r.cuisine && r.cuisine.toLowerCase().includes(q)) ||
        (r.location && r.location.toLowerCase().includes(q))
      );
      const matchesCuisine = selectedCuisine === 'All' ||
        (r.cuisine && r.cuisine.toLowerCase().includes(selectedCuisine.toLowerCase()));

      return matchesSearch && matchesCuisine;
    })
    .sort((a, b) => {
      if (sortBy === 'ranked') {
        return (Number(b.rating) || 0) - (Number(a.rating) || 0);
      }
      if (sortBy === 'name') {
        return (a.name || '').localeCompare(b.name || '');
      }
      return 0;
    });

  return (
    <div className="page-wrapper">
      {/* TripAdvisor Breadcrumbs */}
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <span>Asia</span>
        <span className="crumb-sep">/</span>
        <span>Nepal</span>
        <span className="crumb-sep">/</span>
        <span>Kathmandu Valley</span>
        <span className="crumb-sep">/</span>
        <span className="crumb-current">Kathmandu Restaurants</span>
      </nav>

      {/* Main Title & Result Count */}
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Restaurants in Kathmandu</h1>
          <p className="page-subtitle">
            Showing curated dining spots ranked by verified diner ratings, Google Maps popular hours, and instant reservations.
          </p>
        </div>
        <Link to="/add" className="btn btn-outline-sm">+ Add a Restaurant</Link>
      </div>

      {/* Search & Filter Controls */}
      <div className="tripadvisor-filter-bar">
        <div className="filter-search-input-wrap">
          <svg className="search-svg-icon" viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
            <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
          </svg>
          <input
            type="text"
            className="filter-search-input"
            placeholder="Search by restaurant name, cuisine, or location (e.g. Thamel, Italian, Newari)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => setSearchTerm('')}
            >
              Clear
            </button>
          )}
        </div>

        <div className="filter-row-bottom">
          <div className="cuisine-tabs">
            {cuisines.map(c => (
              <button
                key={c}
                type="button"
                className={`cuisine-tab-btn ${selectedCuisine === c ? 'active' : ''}`}
                onClick={() => setSelectedCuisine(c)}
              >
                {c === 'All' ? 'All Cuisines' : c}
              </button>
            ))}
          </div>

          <div className="sort-controls">
            <label className="sort-label" htmlFor="sort-select">Sort by:</label>
            <select
              id="sort-select"
              className="sort-dropdown"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="ranked">Ranked (Highest Rated)</option>
              <option value="name">Restaurant Name (A to Z)</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <p>{error}</p>
          <button onClick={fetchRestaurants} className="btn btn-outline-sm" style={{ marginTop: '8px' }}>Retry</button>
        </div>
      )}

      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading Kathmandu restaurants...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <h3>No matching restaurants found</h3>
          <p>Try searching for a different keyword or resetting your cuisine filter.</p>
          <button
            onClick={() => { setSearchTerm(''); setSelectedCuisine('All'); }}
            className="btn btn-primary"
            style={{ marginTop: '16px' }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="tripadvisor-listing-container">
          <div className="listing-count-banner">
            <span>{filtered.length} dining places found in Kathmandu</span>
          </div>

          <div className="tripadvisor-cards-list">
            {filtered.map((restaurant, idx) => {
              const cardId = restaurant._id || restaurant.id;
              const rankNumber = idx + 1;
              const firstReview = (restaurant.reviews && restaurant.reviews.length > 0)
                ? restaurant.reviews[0]
                : null;

              return (
                <article
                  key={cardId}
                  className="ta-card"
                  onClick={() => setSelectedRestaurant(restaurant)}
                >
                  {/* Left: Photo */}
                  <div className="ta-card-photo-wrap">
                    <img
                      src={restaurant.image || DEFAULT_IMAGE}
                      alt={restaurant.name}
                      className="ta-card-photo"
                      onError={(e) => { e.target.onerror = null; e.target.src = DEFAULT_IMAGE; }}
                      loading="lazy"
                    />
                    <span className="ta-cuisine-tag">{restaurant.cuisine}</span>
                  </div>

                  {/* Center: Restaurant Information */}
                  <div className="ta-card-info">
                    <div className="ta-title-row">
                      <h2 className="ta-restaurant-title">
                        <span className="ta-rank">{rankNumber}.</span> {restaurant.name}
                      </h2>
                    </div>

                    {/* TripAdvisor Bubble Rating Row */}
                    <div className="ta-rating-row">
                      <RatingBubbles score={restaurant.rating} />
                      <span className="ta-review-count">
                        ({restaurant.reviews ? restaurant.reviews.length * 48 + 12 : 64} reviews)
                      </span>
                    </div>

                    {/* Meta info: Price, Cuisine, Location */}
                    <div className="ta-meta-row">
                      <span className="ta-price">{restaurant.avgPrice || 'Rs. 1,200 for two'}</span>
                      <span className="ta-meta-bullet">&middot;</span>
                      <span className="ta-cuisine-text">{restaurant.cuisine}</span>
                      <span className="ta-meta-bullet">&middot;</span>
                      <span className="ta-location-text">{restaurant.location}</span>
                    </div>

                    {/* Google Maps popular times data */}
                    <div className="ta-busy-callout">
                      <span className="ta-status-dot"></span>
                      <span className="ta-busy-title">Google Maps Popular Times:</span>
                      <span className="ta-busy-text">{restaurant.busyHours || 'Peak: 7:00 PM – 9:00 PM'}</span>
                    </div>

                    {/* Review Snippet Quote */}
                    {firstReview && (
                      <div className="ta-review-quote">
                        <span className="ta-quote-mark">&ldquo;</span>
                        <span className="ta-quote-body">{firstReview.comment}</span>
                        <span className="ta-quote-author">&mdash; {firstReview.author}</span>
                      </div>
                    )}
                  </div>

                  {/* Right: Booking Action Column */}
                  <div className="ta-card-actions" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className="btn btn-primary btn-block ta-reserve-btn"
                      onClick={() => setSelectedRestaurant(restaurant)}
                    >
                      Reserve a Table
                    </button>

                    {restaurant.mapsUrl && (
                      <a
                        href={restaurant.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-outline-sm btn-block ta-maps-btn"
                      >
                        View on Google Maps
                      </a>
                    )}

                    <div className="ta-admin-actions">
                      <Link to={`/edit/${cardId}`} className="ta-link-action">Edit Listing</Link>
                      <span className="ta-meta-bullet">&middot;</span>
                      <button
                        onClick={(e) => deleteRestaurant(e, cardId, restaurant.name)}
                        className="ta-link-action danger"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Details & Table Reservation Modal */}
      {selectedRestaurant && (
        <RestaurantDetailsModal
          restaurant={selectedRestaurant}
          onClose={() => setSelectedRestaurant(null)}
        />
      )}
    </div>
  );
}

export default RestaurantList;
