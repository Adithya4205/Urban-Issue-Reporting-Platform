import axios from 'axios';
export const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:4000/api',
  withCredentials: false
});
