import { apiRequest } from './client';

export function getTags() {
  return apiRequest('/api/tags/');
}

export function createTag(payload) {
  return apiRequest('/api/tags/', {
    method: 'POST',
    body: payload,
  });
}

export function updateTag(id, payload) {
  return apiRequest(`/api/tags/${id}/`, {
    method: 'PATCH',
    body: payload,
  });
}

export function deleteTag(id) {
  return apiRequest(`/api/tags/${id}/`, {
    method: 'DELETE',
  });
}
