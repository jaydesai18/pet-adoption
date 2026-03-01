import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
});

// Attach token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const registerUser = (data) => API.post('/auth/register', data);
export const loginUser = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');
export const updateMe = (data) => API.put('/auth/me', data);

// Pets
export const getPets = (params) => API.get('/pets', { params });
export const getPet = (id) => API.get(`/pets/${id}`);
export const getBreeds = () => API.get('/pets/breeds');
export const createPet = (data) => API.post('/pets', data, { headers: { 'Content-Type': 'multipart/form-data' } });
export const updatePet = (id, data) => API.put(`/pets/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
export const deletePet = (id) => API.delete(`/pets/${id}`);

// Applications
export const submitApplication = (data) => API.post('/applications', data);
export const getMyApplications = () => API.get('/applications/my');
export const getAllApplications = (params) => API.get('/applications', { params });
export const reviewApplication = (id, data) => API.put(`/applications/${id}/review`, data);

// Admin
export const getAdminStats = () => API.get('/admin/stats');
export const getUsers = () => API.get('/admin/users');

export default API;
