// src/services/api/client.ts

import axios from 'axios';

// Configuración base de Axios para el backend principal
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000", // Asegúrate que apunte a tu backend local
  withCredentials: true,
  timeout: 30000,
});

// Interceptor de solicitud para agregar el token JWT
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor de respuesta para manejar errores 401 y refresco de token
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem("refreshToken");
        if (!refreshToken) throw new Error("No hay refresh token.");

        const { data } = await axios.post(
          `${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api/token/refresh/`,
          { refresh: refreshToken },
          { withCredentials: true }
        );

        localStorage.setItem("authToken", data.access);
        if (data.refresh) {
          localStorage.setItem("refreshToken", data.refresh);
        }

        apiClient.defaults.headers.common['Authorization'] = `Bearer ${data.access}`;
        originalRequest.headers.Authorization = `Bearer ${data.access}`;
        return apiClient(originalRequest);
        
      } catch (refreshError) {
        console.error("Error refrescando token:", refreshError);
        localStorage.removeItem("authToken");
        localStorage.removeItem("refreshToken");
        if (window.location.pathname !== "/login") { // Cambiado de /auth a /login si esa es tu ruta
            window.location.href = "/login?session_expired=true";
        }
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);