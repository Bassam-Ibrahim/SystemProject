
import { apiRequest } from './client';

export const fetchMyClaims = async () => {
  const response = await apiRequest('/claims/mine');
  return response.claims || [];
};

export const confirmClaimReturn = async (claimId) => {
  return apiRequest(`/claims/${claimId}/confirm-return`, {
    method: 'PATCH',
  });
};
