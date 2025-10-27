import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000'; // Change to your backend URL

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('userToken'); // In React Native, use AsyncStorage
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('userToken');
      // You might want to redirect to login here
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (username, password) => 
    api.post('/auth/login', { username, password }).then(res => res.data),
  
  register: (userData) => 
    api.post('/auth/register', userData).then(res => res.data),
  
  getCurrentUser: (token) => 
    api.get('/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => res.data),
};

export const strategiesAPI = {
  generate: (strategyData, token) =>
    api.post('/strategies/generate', strategyData, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => res.data),
  
  getRecent: (limit = 10, token) =>
    api.get(`/strategies/recent?limit=${limit}`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => res.data),
  
  triggerDaily: (token) =>
    api.post('/strategies/daily/generate', {}, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => res.data),
};

export const schedulerAPI = {
  getJobs: (token) =>
    api.get('/scheduler/jobs', {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => res.data),
  
  enableJob: (jobName, token) =>
    api.post(`/scheduler/jobs/${jobName}/enable`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => res.data),
  
  disableJob: (jobName, token) =>
    api.post(`/scheduler/jobs/${jobName}/disable`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => res.data),
};

export const performanceAPI = {
  getPerformance: (days = 30, token) =>
    api.get(`/positions/performance?days=${days}`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => res.data),
};

export default api;