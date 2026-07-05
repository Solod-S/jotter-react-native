import { apiRequest } from './client';

export function login(username, password) {
  return apiRequest('/api/auth/token/', {
    method: 'POST',
    auth: false,
    body: { username, password },
  });
}

export function register(username, password, password2) {
  return apiRequest('/api/auth/register/', {
    method: 'POST',
    auth: false,
    body: { username, password, password2 },
  });
}

export function refreshAccessToken(refresh) {
  return apiRequest('/api/auth/token/refresh/', {
    method: 'POST',
    auth: false,
    body: { refresh },
  });
}
