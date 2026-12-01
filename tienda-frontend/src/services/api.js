
import axios from 'axios';

// URL del backend: en despliegue se define con VITE_API_URL; en local se usa localhost
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Agregar JWT a solicitudes protegidas
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Manejar errores HTTP
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      (error.response
        ? 'Ocurrió un error en la solicitud'
        : 'No se pudo conectar con el servidor');

    if (status === 401) {
      const isLoginRequest =
        error.config?.url?.includes('/auth/login');

      if (!isLoginRequest) {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        localStorage.removeItem('role');

        window.location.href = '/login';
      }
    }

    if (status === 403) {
      // Mantener la sesión y mostrar el error
      // en el componente que realizó la solicitud.
    }

    return Promise.reject({ status, message });
  }
);

export default api;
