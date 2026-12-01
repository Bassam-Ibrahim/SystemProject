import { apiRequest } from './client';

// ---------------- ITEMS ----------------

export const fetchItems = async () => {
  const response = await apiRequest('/items');
  return response.items || [];
};

export const createItemRequest = async (values) => {
  const response = await apiRequest('/items', {
    method: 'POST',
    body: values,
  });

  return response.item;
};

export const updateItemRequest = async (id, values) => {
  const response = await apiRequest(`/items/${id}`, {
    method: 'PUT',
    body: values,
  });

  return response.item;
};

export const deleteItemRequest = (id) =>
  apiRequest(`/items/${id}`, {
    method: 'DELETE',
  });

// ---------------- CLAIMS ----------------

export const submitClaims = (itemIds, note, evidenceImage) =>
  apiRequest('/claims', {
    method: 'POST',
    body: {
      itemIds,
      note,
      evidenceImage,
    },
  });

export const fetchMyClaims = async () => {
  const response = await apiRequest('/claims/mine');
  return response.claims || [];
};

export const confirmClaimReturn = (claimId) =>
  apiRequest(`/claims/${claimId}/confirm-return`, {
    method: 'PATCH',
  });

// ---------------- REVIEWS ----------------

// All community transaction reviews
export const fetchReviews = async () => {
  const response = await apiRequest('/reviews');
  return response.reviews || [];
};

// Submit review for a completed claim
export const submitTransactionReview = (claimId, values) =>
  apiRequest(`/reviews/transaction/${claimId}`, {
    method: 'POST',
    body: values,
  });

// Reviews received by a user
export const fetchUserTransactionReviews = async (userId) => {
  const response = await apiRequest(`/reviews/users/${userId}`);
  return response.reviews || [];
};

// Claims reviewed by current user
export const fetchMyReviewedClaims = async () => {
  const response = await apiRequest('/reviews/mine/claims');
  return response.reviewedClaimIds || [];
};

// ---------------- OTHER ----------------

export const fetchItemMatches = async (itemId) => {
  const response = await apiRequest(`/items/matches/${itemId}`);
  return response.matches || [];
};

// Upload item image
export async function uploadItemImage(file) {
  const formData = new FormData();
  formData.append('image', file);

  const response = await apiRequest('/upload', {
    method: 'POST',
    formData,
  });

  return response.url;
}