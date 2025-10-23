import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use(
  (config) => {
    // Try to get token from admin storage or regular user storage
    const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
    console.log('API Request:', config.method.toUpperCase(), config.url);
    console.log('Using token:', token ? 'Yes' : 'No');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.config.method.toUpperCase(), response.config.url, response.status);
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.status, error.message);
    if (error.response?.status === 401) {
      console.warn('Unauthorized - clearing tokens');
      localStorage.removeItem('adminToken');
      localStorage.removeItem('token');
      // Don't auto-redirect for now, just show error
    }
    return Promise.reject(error);
  }
);

export default api;

