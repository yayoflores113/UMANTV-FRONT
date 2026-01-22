import api from './api';

const viaticoService = {
  // Obtener todos los viáticos
  getAll: async () => {
    const response = await api.get('/viaticos');
    return response.data;
  },

  // Obtener un viático por ID
  getById: async (id) => {
    const response = await api.get(`/viaticos/${id}`);
    return response.data;
  },

  // Crear un nuevo viático
  create: async (viaticoData) => {
    const response = await api.post('/viaticos', viaticoData);
    return response.data;
  },

  // Actualizar un viático
  update: async (id, viaticoData) => {
    const response = await api.put(`/viaticos/${id}`, viaticoData);
    return response.data;
  },

  // Eliminar un viático
  delete: async (id) => {
    const response = await api.delete(`/viaticos/${id}`);
    return response.data;
  }
};

export default viaticoService;