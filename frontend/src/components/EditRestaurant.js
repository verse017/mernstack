import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API_BASE from '../api';

function EditRestaurant() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [location, setLocation] = useState('');
  const [rating, setRating] = useState('4.5');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [avgPrice, setAvgPrice] = useState('');
  const [busyHours, setBusyHours] = useState('');
  const [openingHours, setOpeningHours] = useState('');
  const [phone, setPhone] = useState('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    axios.get(`${API_BASE}/${id}`)
      .then(response => {
        const data = response.data;
        setName(data.name || '');
        setCuisine(data.cuisine || '');
        setLocation(data.location || '');
        setRating(String(data.rating || '4.5'));
        setDescription(data.description || '');
        setImage(data.image || '');
        setAvgPrice(data.avgPrice || 'Rs. 1,200 for two');
        setBusyHours(data.busyHours || 'Peak rush: 7:00 PM – 9:00 PM');
        setOpeningHours(data.openingHours || '11:00 AM – 10:00 PM');
        setPhone(data.phone || '+977 1-4250000');
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setErrorMsg('Failed to fetch restaurant details.');
        setLoading(false);
      });
  }, [id]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const payload = {
      name: name.trim(),
      cuisine: cuisine.trim(),
      location: location.trim(),
      rating: parseFloat(rating) || 4.0,
      description: description.trim(),
      image: image.trim(),
      avgPrice: avgPrice.trim(),
      busyHours: busyHours.trim(),
      openingHours: openingHours.trim(),
      phone: phone.trim()
    };

    setSubmitting(true);

    try {
      await axios.put(`${API_BASE}/update/${id}`, payload);
      setSuccessMsg('Restaurant updated successfully!');
      setTimeout(() => {
        navigate('/');
      }, 700);
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to update restaurant: ' + (err.response?.data?.message || err.message));
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner"></div>
        <p>Loading restaurant...</p>
      </div>
    );
  }

  return (
    <div className="form-page-wrapper">
      <div className="form-container">
        <div className="form-header">
          <Link to="/" className="back-link">&larr; Back to Kathmandu Restaurants</Link>
          <h1 className="page-title">Edit Restaurant Listing</h1>
          <p className="page-subtitle">Update restaurant profile, Google Maps details, and dining hours</p>
        </div>

        {errorMsg && <div className="alert alert-error">{errorMsg}</div>}
        {successMsg && <div className="alert alert-success">{successMsg}</div>}

        <form onSubmit={onSubmit} className="minimal-form">
          <div className="form-group">
            <label className="form-label">Restaurant Name *</label>
            <input
              type="text"
              required
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="form-group flex-1">
              <label className="form-label">Cuisine Type *</label>
              <input
                type="text"
                required
                className="form-control"
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
              />
            </div>

            <div className="form-group flex-1">
              <label className="form-label">Location in Kathmandu *</label>
              <input
                type="text"
                required
                className="form-control"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group flex-1">
              <label className="form-label">Average Price *</label>
              <input
                type="text"
                required
                className="form-control"
                value={avgPrice}
                onChange={(e) => setAvgPrice(e.target.value)}
              />
            </div>

            <div className="form-group flex-1">
              <label className="form-label">Google Maps Busy Times</label>
              <input
                type="text"
                className="form-control"
                value={busyHours}
                onChange={(e) => setBusyHours(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group flex-1">
              <label className="form-label">Opening Hours</label>
              <input
                type="text"
                className="form-control"
                value={openingHours}
                onChange={(e) => setOpeningHours(e.target.value)}
              />
            </div>

            <div className="form-group flex-1">
              <label className="form-label">Contact Phone</label>
              <input
                type="text"
                className="form-control"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group flex-1">
              <label className="form-label">Rating</label>
              <select
                className="form-control"
                value={rating}
                onChange={(e) => setRating(e.target.value)}
              >
                <option value="5.0">5.0 — Exceptional</option>
                <option value="4.8">4.8 — Outstanding</option>
                <option value="4.6">4.6 — Excellent</option>
                <option value="4.5">4.5 — Great</option>
                <option value="4.2">4.2 — Very Good</option>
                <option value="4.0">4.0 — Good</option>
              </select>
            </div>

            <div className="form-group flex-1">
              <label className="form-label">Photo URL</label>
              <input
                type="url"
                className="form-control"
                value={image}
                onChange={(e) => setImage(e.target.value)}
              />
            </div>
          </div>

          {image && (
            <div className="image-preview-box">
              <span className="preview-label">Photo Preview:</span>
              <img
                src={image}
                alt="Preview"
                className="preview-img"
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Description & Atmosphere</label>
            <textarea
              className="form-control textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows="3"
            />
          </div>

          <div className="form-actions">
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary btn-block"
            >
              {submitting ? 'Updating...' : 'Update Restaurant Listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditRestaurant;
