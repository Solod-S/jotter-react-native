import { apiRequest } from './client';

export function getCategories() {
  return apiRequest('/api/categories/');
}

export function createCategory(payload) {
  return apiRequest('/api/categories/', {
    method: 'POST',
    body: payload,
  });
}

export function updateCategory(id, payload) {
  return apiRequest(`/api/categories/${id}/`, {
    method: 'PATCH',
    body: payload,
  });
}

export function deleteCategory(id) {
  return apiRequest(`/api/categories/${id}/`, {
    method: 'DELETE',
  });
}
