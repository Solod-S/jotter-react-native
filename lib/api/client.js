import { clearTokens, getAccessToken, getRefreshToken, setAccessToken } from '../auth/storage';

let authFailureHandler = null;
let refreshPromise = null;

export class ApiError extends Error {
  constructor(message, status = 0, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export function setAuthFailureHandler(handler) {
  authFailureHandler = handler;
}

export function getApiUrl() {
  const apiUrl = process.env.EXPO_PUBLIC_API_URL;

  if (!apiUrl) {
    throw new ApiError('API URL is not configured', 0, { code: 'API_URL_MISSING' });
  }

  return apiUrl.replace(/\/$/, '');
}

function buildUrl(path) {
  return `${getApiUrl()}${path.startsWith('/') ? path : `/${path}`}`;
}

function normalizeErrorMessage(payload, status) {
  if (!payload) {
    if (status === 0) return 'Could not connect to the server. Check your connection.';
    if (status === 401) return 'Your session expired. Please log in again.';
    if (status === 403) return 'You do not have permission for this action.';
    if (status === 404) return 'This item could not be found.';
    if (status >= 500) return 'Server error. Please try again later.';
    return 'Request failed. Please check the form and try again.';
  }

  if (typeof payload === 'string') {
    return payload;
  }

  if (payload.detail) {
    return Array.isArray(payload.detail) ? payload.detail.join(' ') : String(payload.detail);
  }

  if (payload.non_field_errors) {
    return Array.isArray(payload.non_field_errors)
      ? payload.non_field_errors.join(' ')
      : String(payload.non_field_errors);
  }

  const firstKey = Object.keys(payload)[0];
  const firstValue = firstKey ? payload[firstKey] : null;
  if (firstValue) {
    const message = Array.isArray(firstValue) ? firstValue.join(' ') : String(firstValue);
    return `${firstKey}: ${message}`;
  }

  return 'Request failed. Please check the form and try again.';
}

async function parseResponse(response) {
  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refresh = await getRefreshToken();
      if (!refresh) {
        throw new ApiError('Your session expired. Please log in again.', 401);
      }

      const response = await fetch(buildUrl('/api/auth/token/refresh/'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh }),
      });
      const payload = await parseResponse(response);

      if (!response.ok || !payload?.access) {
        throw new ApiError(normalizeErrorMessage(payload, response.status), response.status, payload);
      }

      await setAccessToken(payload.access);
      return payload.access;
    })().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

async function handleAuthFailure() {
  await clearTokens();
  if (authFailureHandler) {
    await Promise.resolve(authFailureHandler());
  }
}

export async function apiRequest(path, options = {}) {
  const {
    method = 'GET',
    body,
    auth = true,
    retrying = false,
    headers = {},
  } = options;

  const requestHeaders = {
    Accept: 'application/json',
    ...headers,
  };

  const init = { method, headers: requestHeaders };

  if (body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json';
    init.body = typeof body === 'string' ? body : JSON.stringify(body);
  }

  if (auth) {
    const access = await getAccessToken();
    if (access) {
      requestHeaders.Authorization = `Bearer ${access}`;
    }
  }

  let response;
  try {
    response = await fetch(buildUrl(path), init);
  } catch (error) {
    throw new ApiError('Could not connect to the server. Check your connection.', 0, error);
  }

  const payload = await parseResponse(response);

  if (response.status === 401 && auth && !retrying) {
    try {
      const nextAccess = await refreshAccessToken();
      return apiRequest(path, {
        ...options,
        retrying: true,
        headers: {
          ...headers,
          Authorization: `Bearer ${nextAccess}`,
        },
      });
    } catch (error) {
      await handleAuthFailure();
      throw error;
    }
  }

  if (!response.ok) {
    throw new ApiError(normalizeErrorMessage(payload, response.status), response.status, payload);
  }

  return payload;
}
