import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add JWT token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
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
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const registerUser = async (data: { name: string; email: string; password: string }) => {
  const response = await api.post('/api/auth/register', data);
  return response.data;
};

export const loginUser = async (data: { email: string; password: string }) => {
  const response = await api.post('/api/auth/login', data);
  return response.data;
};

export const verifyToken = async () => {
  const response = await api.get('/api/auth/verify');
  return response.data;
};

// Upload APIs
export const uploadReport = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await api.post('/api/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

// Summary APIs
export const generateSummary = async (data: { text: string; length: string; file_id?: string }) => {
  const response = await api.post('/api/summary/generate', data);
  return response.data;
};

// History APIs
export const getHistory = async () => {
  const response = await api.get('/api/history');
  return response.data;
};

export const getReport = async (reportId: string) => {
  const response = await api.get(`/api/history/${reportId}`);
  return response.data;
};

export const deleteReport = async (reportId: string) => {
  const response = await api.delete(`/api/history/${reportId}`);
  return response.data;
};

export default api;
