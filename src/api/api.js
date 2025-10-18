import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.API_URL || 'http://127.0.0.1:8000/api',
  headers: {'Content-Type': 'application/json'}
});
