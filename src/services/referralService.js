import api from './api';

export const referralAPI = {
  // Analytics
  getAnalytics: (period = 'monthly') => api.get(`/admin/referrals/analytics?period=${period}`),
  
  // Referral Plans
  getAllPlans: () => api.get('/admin/referrals/plans'),
  getActivePlan: () => api.get('/admin/referrals/plans/active'),
  createPlan: (data) => api.post('/admin/referrals/plans', data),
  updatePlan: (id, data) => api.put(`/admin/referrals/plans/${id}`, data),
  deletePlan: (id) => api.delete(`/admin/referrals/plans/${id}`),
  togglePlanStatus: (id) => api.patch(`/admin/referrals/plans/${id}/toggle-status`),
};

export default referralAPI;

