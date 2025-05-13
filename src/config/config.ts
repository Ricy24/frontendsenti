export const API_BASE_URL = 'http://localhost:8000/api';  // Asegurarse de que termine sin /
export const FRONTEND_URL = 'http://localhost:5174';

export const GOOGLE_CONFIG = {
  client_id: '557499580080-phucv9fvg4aogj8jq2avc7malp3t5qe5.apps.googleusercontent.com',
  cookiepolicy: 'single_host_origin',
  scope: 'email profile',
};

export const CONFIG = {
  api: {
    baseURL: API_BASE_URL,
    timeout: 5000,
    withCredentials: true
  },
  google: GOOGLE_CONFIG,
  frontend: {
    url: FRONTEND_URL
  }
};

export default CONFIG;
