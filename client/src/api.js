import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      if (error.response.status === 401) {
        console.error("Token is invalid or expired, please login again.");
      }
      return Promise.reject(error.response);
    } else if (error.request) {
      console.error("Network error or no response from server.");
      return Promise.reject("Network error or no response from server.");
    } else {
      console.error("Error setting up request:", error.message);
      return Promise.reject(error);
    }
  }
);

export default api;
