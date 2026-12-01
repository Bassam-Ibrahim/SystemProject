// Admin API calls: posts, claims, dashboard stats.
import { apiRequest } from './client';

export const fetchAdminStats = () => apiRequest('/admin/stats');

export const fetchAdminPosts = async () => (await apiRequest('/admin/posts')).posts;

// action: 'approve' | 'reject'
export const reviewAdminPost = async (id, action) =>
  (await apiRequest(`/admin/posts/${id}/${action}`, { method: 'PATCH' })).post;

export const deleteAdminPost = (id) => apiRequest(`/admin/posts/${id}`, { method: 'DELETE' });

export const fetchAdminClaims = async () => (await apiRequest('/admin/claims')).claims;

// action: 'approve' | 'reject'
export const reviewAdminClaim = async (id, action) =>
  (await apiRequest(`/admin/claims/${id}/${action}`, { method: 'PATCH' })).claim;
