import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const client = axios.create({
  baseURL: API_BASE_URL,
});

export function setAuthToken(token) {
  if (token) {
    client.defaults.headers.common.Authorization = `Bearer ${token}`;
    localStorage.setItem('silo_token', token);
  } else {
    delete client.defaults.headers.common.Authorization;
    localStorage.removeItem('silo_token');
  }
}

export function getStoredToken() {
  return localStorage.getItem('silo_token');
}

// Normalize error messages so components can just read err.message
client.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.error ||
      err.response?.data?.details?.[0]?.message ||
      err.message ||
      'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

export default client;
