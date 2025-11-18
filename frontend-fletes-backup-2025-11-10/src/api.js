// src/api.js
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:4000", // cambia si tu backend usa otra URL
});

// Agrega el token a cada request si existe
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
