import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Interceptor: adjuntar token JWT automáticamente
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor: manejar errores globales
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ===== Auth =====
export const authService = {
  login: (datos) => api.post('/auth/login', datos),
  registro: (datos) => api.post('/auth/registro', datos),
  recuperarPassword: (email) => api.post('/auth/recuperar-password', { email }),
  resetPassword: (datos) => api.post('/auth/reset-password', datos),
};

// ===== Reparaciones =====
export const reparacionService = {
  listar: (params) => api.get('/reparaciones', { params }),
  obtener: (id) => api.get(`/reparaciones/${id}`),
  buscarPorCodigo: (codigo) => api.get(`/reparaciones/buscar/${codigo}`),
  crear: (datos) => api.post('/reparaciones', datos),
  solicitar: (datos) => api.post('/reparaciones/solicitar', datos),
  actualizar: (id, datos) => api.put(`/reparaciones/${id}`, datos),
  eliminar: (id) => api.delete(`/reparaciones/${id}`),
};

// ===== Usuarios =====
export const usuarioService = {
  listar: (params) => api.get('/usuarios', { params }),
  listarTecnicos: () => api.get('/usuarios/tecnicos'),
  obtener: (id) => api.get(`/usuarios/${id}`),
  crear: (datos) => api.post('/usuarios', datos),
  actualizar: (id, datos) => api.put(`/usuarios/${id}`, datos),
  eliminar: (id) => api.delete(`/usuarios/${id}`),
};

// ===== Equipos =====
export const equipoService = {
  listar: (params) => api.get('/equipos', { params }),
};

// ===== Repuestos =====
export const repuestoService = {
  listar: (params) => api.get('/repuestos', { params }),
  obtener: (id) => api.get(`/repuestos/${id}`),
  crear: (datos) => api.post('/repuestos', datos),
  actualizar: (id, datos) => api.put(`/repuestos/${id}`, datos),
  eliminar: (id) => api.delete(`/repuestos/${id}`),
};

export default api;
