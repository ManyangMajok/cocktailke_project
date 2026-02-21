import axios from 'axios';

// VITE FIX: Use import.meta.env instead of process.env
const API_BASE_URL = import.meta.env.VITE_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      const refreshToken = localStorage.getItem('refresh_token');
      if (!refreshToken) {
        // No refresh token, redirect to login
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        window.location.href = '/';
        return Promise.reject(error);
      }
      
      try {
        const response = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, {
          refresh: refreshToken
        });
        
        const { access } = response.data;
        localStorage.setItem('access_token', access);
        originalRequest.headers.Authorization = `Bearer ${access}`;
        
        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        window.location.href = '/';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/token/', credentials),
  register: (userData) => api.post('/auth/register/', userData),
  getProfile: () => api.get('/users/profile/'),
  updateProfile: (profileData) => api.put('/users/update_profile/', profileData),
};

// Venues API
export const venuesAPI = {
  getAll: (params = {}) => api.get('/venues/', { params }),
  getById: (id) => api.get(`/venues/${id}/`),
  create: (venueData) => api.post('/venues/', venueData),
  update: (id, venueData) => api.put(`/venues/${id}/`, venueData),
  delete: (id) => api.delete(`/venues/${id}/`),
  toggleHappyHour: (id) => api.post(`/venues/${id}/toggle_happy_hour/`),
  checkIn: (id, note = '') => api.post(`/venues/${id}/check_in/`, { note }),
  getCities: () => api.get('/venues/cities/'),
};

// Dashboard API - Handle authentication gracefully
export const dashboardAPI = {
  getOwnerStats: () => api.get('/dashboard/owner_stats/').catch(error => {
    if (error.response?.status === 401) {
      return { data: null, error: 'Authentication required' };
    }
    throw error;
  }),
  getAdminStats: () => api.get('/dashboard/admin_stats/').catch(error => {
    if (error.response?.status === 401) {
      return { data: null, error: 'Authentication required' };
    }
    throw error;
  }),
};

export default api; // Added export default to match common usage
