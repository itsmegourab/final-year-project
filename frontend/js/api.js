/**
 * Thin wrapper around fetch for the Hyperlocal Marketplace API.
 * Set window.API_BASE_URL before this script loads if your backend
 * runs somewhere other than http://localhost:5000.
 */
const API_BASE_URL = window.API_BASE_URL || 'http://localhost:5000/api';

function getToken() { return localStorage.getItem('hlm_token'); }
function setSession(token, user) {
  localStorage.setItem('hlm_token', token);
  localStorage.setItem('hlm_user', JSON.stringify(user));
}
function clearSession() {
  localStorage.removeItem('hlm_token');
  localStorage.removeItem('hlm_user');
}
function getUser() {
  const raw = localStorage.getItem('hlm_user');
  return raw ? JSON.parse(raw) : null;
}

async function api(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong. Please try again.');
  }
  return data;
}
