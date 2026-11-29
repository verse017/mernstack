import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Link } from 'react-router-dom';
import RestaurantList from './components/RestaurantList';
import AddRestaurant from './components/AddRestaurant';
import EditRestaurant from './components/EditRestaurant';
import Reservations from './components/Reservations';
import Recommendations from './components/Recommendations';
import AuthModal from './components/AuthModal';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';

function Navigation() {
  const { user, logout, openAuth } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="navbar">
      <div className="nav-container">
        <div className="nav-left">
          <Link to="/" className="navbar-brand">
            <span className="brand-title">READY TO EAT</span>
            <span className="brand-subtitle">Kathmandu Valley</span>
          </Link>
        </div>

        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            Restaurants
          </NavLink>
          <NavLink to="/recommendations" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            Top Rated
          </NavLink>
          <NavLink to="/reservations" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            My Reservations
          </NavLink>
          <NavLink to="/add" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            + Add Restaurant
          </NavLink>

          <div className="nav-divider"></div>

          {/* Minimalist Theme Toggle (Zero Emojis, Clean SVG) */}
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? (
              <>
                <svg className="theme-svg-icon" viewBox="0 0 20 20" fill="currentColor" width="14" height="14">
                  <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                </svg>
                <span>Dark</span>
              </>
            ) : (
              <>
                <svg className="theme-svg-icon" viewBox="0 0 20 20" fill="currentColor" width="14" height="14">
                  <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
                </svg>
                <span>Light</span>
              </>
            )}
          </button>

          <div className="nav-divider"></div>

          {user ? (
            <div className="user-profile-badge">
              <span className="user-avatar-circle">
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </span>
              <span className="user-name">{user.name}</span>
              <button type="button" onClick={logout} className="btn-logout">
                Sign Out
              </button>
            </div>
          ) : (
            <div className="auth-nav-buttons">
              <button type="button" className="btn btn-outline-sm" onClick={() => openAuth('login')}>
                Sign In
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => openAuth('signup')}>
                Join
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="app">
            <Navigation />

            <main className="container">
              <Routes>
                <Route path="/" element={<RestaurantList />} />
                <Route path="/recommendations" element={<Recommendations />} />
                <Route path="/reservations" element={<Reservations />} />
                <Route path="/add" element={<AddRestaurant />} />
                <Route path="/edit/:id" element={<EditRestaurant />} />
              </Routes>
            </main>

            <footer className="footer">
              <div className="footer-content">
                <p className="footer-brand">READY TO EAT &middot; Kathmandu Dining & Table Reservations</p>
                <p className="footer-subtext">Verified diner reviews, real-time Google Maps busy hours, and instant reservations.</p>
              </div>
            </footer>

            <AuthModal />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
