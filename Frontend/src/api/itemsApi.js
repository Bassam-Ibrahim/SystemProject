// Student / staff API calls: posts, claims, reviews, image upload.
import { apiRequest } from './client';

export const fetchItems = async () => (await apiRequest('/items')).items;

export const createItemRequest = async (values) =>
  (await apiRequest('/items', { method: 'POST', body: values })).item;

export const updateItemRequest = async (id, values) =>
  (await apiRequest(`/items/${id}`, { method: 'PUT', body: values })).item;

export const deleteItemRequest = (id) => apiRequest(`/items/${id}`, { method: 'DELETE' });

// One claim is created for each selected item.
// Found post -> ownership claim. Lost post -> "I found this" report.
export const submitClaims = (itemIds, note, evidenceImage) =>
  apiRequest('/claims', { method: 'POST', body: { itemIds, note, evidenceImage } });

export const fetchReviews = async () => (await apiRequest('/reviews')).reviews;

export const createReviewRequest = async ({ rating, comment }) =>
  (await apiRequest('/reviews', { method: 'POST', body: { rating, comment } })).review;

// Returns the saved image path, e.g. /uploads/items/item-123-456.jpg
export async function uploadItemImage(file) {
  const formData = new FormData();
  formData.append('image', file);

  const data = await apiRequest('/upload', { method: 'POST', formData });
  return data.url;
}
