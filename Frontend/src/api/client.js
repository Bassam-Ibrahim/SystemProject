// Small fetch helper used by the Lost & Found pages.
// Adds the JWT token automatically and turns API errors into normal JS errors.

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Server address without "/api" (used to build image links)
export const API_ORIGIN = API_URL.replace(/\/api\/?$/, '');

// Cloudinary URLs are returned as-is. Legacy local /uploads paths are
// still resolved against the API origin during the one-time migration period.
export const assetUrl = (path) => {
  if (!path) return '';
  if (/^(https?:|blob:|data:)/.test(path)) return path;
  return `${API_ORIGIN}${path}`;
};

export async function apiRequest(path, { method = 'GET', body, formData } = {}) {
  const headers = {};
  const token = localStorage.getItem('token');

  if (token) headers.Authorization = `Bearer ${token}`;

  let payload;

  if (formData) {
    payload = formData; // the browser sets the multipart header itself
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let response;

  try {
    response = await fetch(`${API_URL}${path}`, { method, headers, body: payload });
  } catch {
    throw new Error('Cannot reach the server. Please check your connection.');
  }

  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    // Expired / invalid token: go back to the login page
    if (response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }

    const error = new Error(data?.message || 'Something went wrong. Please try again.');
    error.status = response.status;
    throw error;
  }

  return data;
}
