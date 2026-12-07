// Centralized backend API configuration
// Uses VITE_API_URL in production (Vercel -> Render) and localhost during local development
export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/$/, '');

export const API_BASE = `${API_BASE_URL}/api`;
