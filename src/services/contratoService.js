import api from './api';

const contratoService = {
  // Obtener todos los contratos
  getAll: async () => {
    const response = await api.get('/contratos');
    return response.data;
  },

  // Obtener un contrato por ID
  getById: async (id) => {
    const response = await api.get(`/contratos/${id}`);
    return response.data;
  },

  // Crear un nuevo contrato
  create: async (contratoData) => {
    const response = await api.post('/contratos', contratoData);
    return response.data;
  },

  // Actualizar un contrato
  update: async (id, contratoData) => {
    const response = await api.put(`/contratos/${id}`, contratoData);
    return response.data;
  },

  // Cancelar un contrato
  delete: async (id) => {
    const response = await api.delete(`/contratos/${id}`);
    return response.data;
  }
};

export default contratoService;