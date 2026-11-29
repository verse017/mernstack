// Centralized API configuration for Ready to Eat
const BASE_URL = process.env.REACT_APP_API_URL || (
  process.env.NODE_ENV === 'production'
    ? '/api'
    : 'http://localhost:5000/api'
);

export const API_BASE = `${BASE_URL}/restaurants`;
export const RESERVATIONS_API = `${BASE_URL}/reservations`;
export const AUTH_API = `${BASE_URL}/auth`;

export default API_BASE;
