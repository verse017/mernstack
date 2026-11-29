import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

function AuthModal() {
  const { authModal, closeAuth, login, signup } = useAuth();
  const [tab, setTab] = useState(authModal.tab || 'login');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!authModal.isOpen) return null;

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (tab === 'login') {
        await login(formData.email, formData.password);
      } else {
        await signup(formData.name, formData.email, formData.password, formData.phone);
      }
      closeAuth();
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.message || err.message || 'Authentication failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={closeAuth}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="auth-tab-group">
            <button
              type="button"
              className={`auth-tab-btn ${tab === 'login' ? 'active' : ''}`}
              onClick={() => { setTab('login'); setError(''); }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`auth-tab-btn ${tab === 'signup' ? 'active' : ''}`}
              onClick={() => { setTab('signup'); setError(''); }}
            >
              Create Account
            </button>
          </div>
          <button className="modal-close-btn" onClick={closeAuth} aria-label="Close">
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="alert alert-error">{error}</div>}

          {tab === 'signup' && (
            <div className="form-group">
              <label className="form-label" htmlFor="auth-name">Full Name</label>
              <input
                id="auth-name"
                name="name"
                type="text"
                required
                className="form-input"
                placeholder="e.g. Aarav Sharma"
                value={formData.name}
                onChange={handleChange}
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="auth-email">Email Address</label>
            <input
              id="auth-email"
              name="email"
              type="email"
              required
              className="form-input"
              placeholder="name@example.com"
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              name="password"
              type="password"
              required
              minLength={6}
              className="form-input"
              placeholder="Minimum 6 characters"
              value={formData.password}
              onChange={handleChange}
            />
          </div>

          {tab === 'signup' && (
            <div className="form-group">
              <label className="form-label" htmlFor="auth-phone">Phone Number (Optional)</label>
              <input
                id="auth-phone"
                name="phone"
                type="tel"
                className="form-input"
                placeholder="e.g. +977 9800000000"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>
          )}

          <div className="modal-actions">
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-block"
            >
              {loading ? 'Please wait...' : (tab === 'login' ? 'Sign In' : 'Create Account')}
            </button>
          </div>

          <p className="auth-footer-text">
            {tab === 'login' ? (
              <>Don't have an account? <button type="button" className="link-button" onClick={() => setTab('signup')}>Create one</button></>
            ) : (
              <>Already have an account? <button type="button" className="link-button" onClick={() => setTab('login')}>Sign in</button></>
            )}
          </p>
        </form>
      </div>
    </div>
  );
}

export default AuthModal;
