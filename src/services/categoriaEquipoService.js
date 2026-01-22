import api from './api';

const categoriaEquipoService = {
  // Obtener todas las categorías
  getAll: async () => {
    const response = await api.get('/categorias-equipos');
    return response.data;
  },

  // Obtener una categoría por ID
  getById: async (id) => {
    const response = await api.get(`/categorias-equipos/${id}`);
    return response.data;
  },

  // Crear una nueva categoría
  create: async (categoriaData) => {
    const response = await api.post('/categorias-equipos', categoriaData);
    return response.data;
  },

  // Actualizar una categoría
  update: async (id, categoriaData) => {
    const response = await api.put(`/categorias-equipos/${id}`, categoriaData);
    return response.data;
  },

  // Eliminar una categoría
  delete: async (id) => {
    const response = await api.delete(`/categorias-equipos/${id}`);
    return response.data;
  }
};

export default categoriaEquipoService;