import api from './api';

const gastoService = {
  // Obtener todos los gastos
  getAll: async () => {
    const response = await api.get('/gastos');
    return response.data;
  },

  // Obtener un gasto por ID
  getById: async (id) => {
    const response = await api.get(`/gastos/${id}`);
    return response.data;
  },

  // Crear un nuevo gasto
  create: async (gastoData) => {
    const response = await api.post('/gastos', gastoData);
    return response.data;
  },

  // Actualizar un gasto
  update: async (id, gastoData) => {
    const response = await api.put(`/gastos/${id}`, gastoData);
    return response.data;
  },

  // Eliminar un gasto
  delete: async (id) => {
    const response = await api.delete(`/gastos/${id}`);
    return response.data;
  }
};

export default gastoService;