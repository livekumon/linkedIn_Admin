import api from './api';

export const planAPI = {
  // Plans
  getAllPlans: () => api.get('/subscription/plans'),
  getPlanById: (id) => api.get(`/subscription/plans/${id}`),
  createPlan: (data) => api.post('/subscription/plans', data),
  updatePlan: (id, data) => api.put(`/subscription/plans/${id}`, data),
  deletePlan: (id) => api.delete(`/subscription/plans/${id}`),
  
  // Features
  getAllFeatures: () => api.get('/subscription/features'),
  getFeatureById: (id) => api.get(`/subscription/features/${id}`),
  createFeature: (data) => api.post('/subscription/features', data),
  updateFeature: (id, data) => api.put(`/subscription/features/${id}`, data),
  deleteFeature: (id) => api.delete(`/subscription/features/${id}`),
};

export default planAPI;



