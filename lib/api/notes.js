import { apiRequest } from './client';

export function getNotes() {
  return apiRequest('/api/notes/');
}

export function getNote(id) {
  return apiRequest(`/api/notes/${id}/`);
}

export function createNote(payload) {
  return apiRequest('/api/notes/', {
    method: 'POST',
    body: payload,
  });
}

export function updateNote(id, payload) {
  return apiRequest(`/api/notes/${id}/`, {
    method: 'PATCH',
    body: payload,
  });
}

export function deleteNote(id) {
  return apiRequest(`/api/notes/${id}/`, {
    method: 'DELETE',
  });
}
