import api from './api';

const coberturaService = {
  // Obtener todas las coberturas
  getAll: async () => {
    const response = await api.get('/coberturas');
    return response.data;
  },

  // Obtener una cobertura por ID
  getById: async (id) => {
    const response = await api.get(`/coberturas/${id}`);
    return response.data;
  },

  // Crear una nueva cobertura
  create: async (coberturaData) => {
    const response = await api.post('/coberturas', coberturaData);
    return response.data;
  },

  // Actualizar una cobertura
  update: async (id, coberturaData) => {
    const response = await api.put(`/coberturas/${id}`, coberturaData);
    return response.data;
  },

  // Cancelar una cobertura
  delete: async (id) => {
    const response = await api.delete(`/coberturas/${id}`);
    return response.data;
  }
};

export default coberturaService;