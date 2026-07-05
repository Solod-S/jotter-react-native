export const ACCESS_TOKEN_KEY = 'jotter_access_token';
export const REFRESH_TOKEN_KEY = 'jotter_refresh_token';

const memoryStore = new Map();

export function getAccessToken() {
  return Promise.resolve(memoryStore.get(ACCESS_TOKEN_KEY) || null);
}

export function setAccessToken(token) {
  memoryStore.set(ACCESS_TOKEN_KEY, token);
  return Promise.resolve();
}

export function getRefreshToken() {
  return Promise.resolve(memoryStore.get(REFRESH_TOKEN_KEY) || null);
}

export function setRefreshToken(token) {
  memoryStore.set(REFRESH_TOKEN_KEY, token);
  return Promise.resolve();
}

export async function clearTokens() {
  memoryStore.delete(ACCESS_TOKEN_KEY);
  memoryStore.delete(REFRESH_TOKEN_KEY);
}

export async function setTokens(tokens) {
  await Promise.all([
    setAccessToken(tokens.access),
    setRefreshToken(tokens.refresh),
  ]);
}
