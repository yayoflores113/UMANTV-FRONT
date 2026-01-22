import api from './api';

const empleadoService = {
  // Obtener todos los empleados (usuarios activos)
  getAll: async () => {
    const response = await api.get('/usuarios');
    return response.data;
  },

  // Obtener un empleado por ID
  getById: async (id) => {
    const response = await api.get(`/usuarios/${id}`);
    return response.data;
  },

  // Crear nuevo empleado
  create: async (data) => {
    const response = await api.post('/usuarios', data);
    return response.data;
  },

  // Actualizar empleado
  update: async (id, data) => {
    const response = await api.put(`/usuarios/${id}`, data);
    return response.data;
  },

  // Desactivar empleado
  delete: async (id) => {
    const response = await api.delete(`/usuarios/${id}`);
    return response.data;
  },

  // Obtener roles disponibles
  getRoles: async () => {
    const response = await api.get('/roles');
    return response.data;
  }
};

export default empleadoService;