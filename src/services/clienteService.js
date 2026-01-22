import api from './api';

const clienteService = {
  // Obtener todos los clientes
  getAll: async () => {
    const response = await api.get('/clientes');
    return response.data;
  },

  // Obtener un cliente por ID
  getById: async (id) => {
    const response = await api.get(`/clientes/${id}`);
    return response.data;
  },

  // Crear un nuevo cliente
  create: async (clienteData) => {
    const response = await api.post('/clientes', clienteData);
    return response.data;
  },

  // Actualizar un cliente
  update: async (id, clienteData) => {
    const response = await api.put(`/clientes/${id}`, clienteData);
    return response.data;
  },

  // Eliminar un cliente (desactivar)
  delete: async (id) => {
    const response = await api.delete(`/clientes/${id}`);
    return response.data;
  }
};

export default clienteService;