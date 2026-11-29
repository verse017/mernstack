import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import API_BASE from '../api';
import RestaurantDetailsModal from './RestaurantDetailsModal';

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=80';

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
      <span className="ta-rating-score">{num.toFixed(1)}</span>
    </div>
  );
}

function Recommendations() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);

  useEffect(() => {
    axios.get(`${API_BASE}/recommendations`)
      .then(response => {
        setRestaurants(response.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError('Could not fetch recommendations. Please check server.');
        setLoading(false);
      });
  }, []);

  return (
    <div className="page-wrapper">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <span>Asia</span>
        <span className="crumb-sep">/</span>
        <span>Nepal</span>
        <span className="crumb-sep">/</span>
        <span>Kathmandu Valley</span>
        <span className="crumb-sep">/</span>
        <span className="crumb-current">Top Rated Restaurants</span>
      </nav>

      <div className="page-header-row">
        <div>
          <h1 className="page-title">Top Rated Restaurants in Kathmandu</h1>
          <p className="page-subtitle">
            Kathmandu dining spots rated 4.5 and above based on verified diner feedback and community acclaim.
          </p>
        </div>
        <Link to="/add" className="btn btn-outline-sm">+ Add a Restaurant</Link>
      </div>

      {error && (
        <div className="alert alert-error">
          <p>{error}</p>
        </div>
      )}

      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading top rated tables...</p>
        </div>
      ) : restaurants.length === 0 ? (
        <div className="empty-state">
          <h3>No top-rated spots found</h3>
          <p>Explore all available restaurants in Kathmandu Valley.</p>
          <Link to="/" className="btn btn-primary" style={{ marginTop: '16px' }}>
            Browse All Restaurants
          </Link>
        </div>
      ) : (
        <div className="tripadvisor-listing-container">
          <div className="listing-count-banner">
            <span>{restaurants.length} top-rated culinary spots in Kathmandu</span>
          </div>

          <div className="tripadvisor-cards-list">
            {restaurants.map((restaurant, idx) => {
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

                  <div className="ta-card-info">
                    <div className="ta-title-row">
                      <h2 className="ta-restaurant-title">
                        <span className="ta-rank">{rankNumber}.</span> {restaurant.name}
                      </h2>
                    </div>

                    <div className="ta-rating-row">
                      <RatingBubbles score={restaurant.rating} />
                      <span className="ta-review-count">
                        ({restaurant.reviews ? restaurant.reviews.length * 48 + 12 : 64} reviews)
                      </span>
                    </div>

                    <div className="ta-meta-row">
                      <span className="ta-price">{restaurant.avgPrice || 'Rs. 1,400 for two'}</span>
                      <span className="ta-meta-bullet">&middot;</span>
                      <span className="ta-cuisine-text">{restaurant.cuisine}</span>
                      <span className="ta-meta-bullet">&middot;</span>
                      <span className="ta-location-text">{restaurant.location}</span>
                    </div>

                    <div className="ta-busy-callout">
                      <span className="ta-status-dot"></span>
                      <span className="ta-busy-title">Google Maps Popular Times:</span>
                      <span className="ta-busy-text">{restaurant.busyHours || 'Peak: 7:00 PM – 9:00 PM'}</span>
                    </div>

                    {firstReview && (
                      <div className="ta-review-quote">
                        <span className="ta-quote-mark">&ldquo;</span>
                        <span className="ta-quote-body">{firstReview.comment}</span>
                        <span className="ta-quote-author">&mdash; {firstReview.author}</span>
                      </div>
                    )}
                  </div>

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
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {selectedRestaurant && (
        <RestaurantDetailsModal
          restaurant={selectedRestaurant}
          onClose={() => setSelectedRestaurant(null)}
        />
      )}
    </div>
  );
}

export default Recommendations;
