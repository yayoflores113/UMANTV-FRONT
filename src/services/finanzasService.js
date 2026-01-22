import api from './api';

const finanzasService = {
  // ===== ANTICIPOS =====
  getAnticipos: async () => {
    const response = await api.get('/anticipos');
    return response.data;
  },

  createAnticipo: async (data) => {
    const response = await api.post('/anticipos', data);
    return response.data;
  },

  autorizarAnticipo: async (id, data) => {
    const response = await api.post(`/anticipos/${id}/autorizar`, data);
    return response.data;
  },

  rechazarAnticipo: async (id, data) => {
    const response = await api.post(`/anticipos/${id}/rechazar`, data);
    return response.data;
  },

  updateAnticipo: async (id, data) => {
    const response = await api.put(`/anticipos/${id}`, data);
    return response.data;
  },

  // ===== PAGOS =====
  getPagos: async () => {
    const response = await api.get('/pagos');
    return response.data;
  },

  createPago: async (data) => {
    const response = await api.post('/pagos', data);
    return response.data;
  },

  updatePago: async (id, data) => {
    const response = await api.put(`/pagos/${id}`, data);
    return response.data;
  },

  deletePago: async (id) => {
    const response = await api.delete(`/pagos/${id}`);
    return response.data;
  },

  // ===== VIÁTICOS =====
  getViaticos: async () => {
    const response = await api.get('/viaticos');
    return response.data;
  },

  createViatico: async (data) => {
    const response = await api.post('/viaticos', data);
    return response.data;
  },

  updateViatico: async (id, data) => {
    const response = await api.put(`/viaticos/${id}`, data);
    return response.data;
  },

  deleteViatico: async (id) => {
    const response = await api.delete(`/viaticos/${id}`);
    return response.data;
  }
};

export default finanzasService;