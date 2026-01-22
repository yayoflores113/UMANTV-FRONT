import api from './api';

const anticipoService = {
  // Obtener todos los anticipos
  getAll: async () => {
    const response = await api.get('/anticipos');
    return response.data;
  },

  // Obtener un anticipo por ID
  getById: async (id) => {
    const response = await api.get(`/anticipos/${id}`);
    return response.data;
  },

  // Crear un nuevo anticipo
  create: async (anticipoData) => {
    const response = await api.post('/anticipos', anticipoData);
    return response.data;
  },

  // Actualizar un anticipo
  update: async (id, anticipoData) => {
    const response = await api.put(`/anticipos/${id}`, anticipoData);
    return response.data;
  },

  // Autorizar un anticipo
  autorizar: async (id, data) => {
    const response = await api.post(`/anticipos/${id}/autorizar`, data);
    return response.data;
  },

  // Rechazar un anticipo
  rechazar: async (id, data) => {
    const response = await api.post(`/anticipos/${id}/rechazar`, data);
    return response.data;
  },

  // Eliminar un anticipo
  delete: async (id) => {
    const response = await api.delete(`/anticipos/${id}`);
    return response.data;
  }
};

export default anticipoService;