import api from './api';

const equipoService = {
  // Obtener todos los equipos
  getAll: async () => {
    const response = await api.get('/equipos');
    return response.data;
  },

  // Obtener equipos disponibles
  getDisponibles: async () => {
    const response = await api.get('/equipos-disponibles');
    return response.data;
  },

  // Obtener un equipo por ID
  getById: async (id) => {
    const response = await api.get(`/equipos/${id}`);
    return response.data;
  },

  // Crear un nuevo equipo
  create: async (equipoData) => {
    const response = await api.post('/equipos', equipoData);
    return response.data;
  },

  // Actualizar un equipo
  update: async (id, equipoData) => {
    const response = await api.put(`/equipos/${id}`, equipoData);
    return response.data;
  },

  // Eliminar un equipo (desactivar)
  delete: async (id) => {
    const response = await api.delete(`/equipos/${id}`);
    return response.data;
  }
};

export default equipoService;