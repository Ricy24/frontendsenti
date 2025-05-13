import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

const axiosInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  }
});

const authService = {
  async login(username: string, password: string) {
    try {
      const response = await axiosInstance.post('/auth/login/', { username, password });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error en el inicio de sesión');
    }
  },

  async getUser() {
    try {
      const response = await axiosInstance.get('/auth/me/');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error al obtener usuario');
    }
  },

  async logout() {
    try {
      const response = await axiosInstance.post('/auth/logout/');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error al cerrar sesión');
    }
  },

  async register(data: any) {
    try {
      const response = await axiosInstance.post('/auth/register/', data);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error en el registro');
    }
  }
};

export default authService;
