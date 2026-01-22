import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import gastoService from '../services/gastoService';
import coberturaService from '../services/coberturaService';

const Gastos = () => {
  const [gastos, setGastos] = useState([]);
  const [coberturas, setCoberturas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterCategoria, setFilterCategoria] = useState('todos');
  const [filterEstado, setFilterEstado] = useState('todos');
  const [showModal, setShowModal] = useState(false);
  const [editingGasto, setEditingGasto] = useState(null);
  const [formData, setFormData] = useState({
    cobertura_id: '',
    categoria: 'operativo',
    concepto: '',
    descripcion: '',
    monto: '',
    fecha_gasto: new Date().toISOString().split('T')[0],
    proveedor: '',
    usuario_registro_id: '',
    estado: 'registrado',
    observaciones: ''
  });

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [gastosData, coberturasData] = await Promise.all([
        gastoService.getAll(),
        coberturaService.getAll()
      ]);
      setGastos(gastosData);
      setCoberturas(coberturasData);
      setLoading(false);
    } catch (error) {
      console.error('Error al cargar datos:', error);
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const dataToSend = {
        ...formData,
        usuario_registro_id: user.id
      };

      if (editingGasto) {
        await gastoService.update(editingGasto.id, dataToSend);
      } else {
        await gastoService.create(dataToSend);
      }
      loadData();
      closeModal();
    } catch (error) {
      console.error('Error al guardar gasto:', error);
      alert(error.response?.data?.message || 'Error al guardar el gasto');
    }
  };

  const handleEdit = (gasto) => {
    setEditingGasto(gasto);
    
    const formatDate = (date) => {
      if (!date) return '';
      return date.split('T')[0];
    };
    
    setFormData({
      cobertura_id: gasto.cobertura_id || '',
      categoria: gasto.categoria,
      concepto: gasto.concepto,
      descripcion: gasto.descripcion || '',
      monto: gasto.monto,
      fecha_gasto: formatDate(gasto.fecha_gasto),
      proveedor: gasto.proveedor || '',
      usuario_registro_id: gasto.usuario_registro_id,
      estado: gasto.estado,
      observaciones: gasto.observaciones || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Está seguro de eliminar este gasto?')) {
      try {
        await gastoService.delete(id);
        loadData();
      } catch (error) {
        console.error('Error al eliminar gasto:', error);
        alert('Error al eliminar el gasto');
      }
    }
  };

  const openNewModal = () => {
    setEditingGasto(null);
    setFormData({
      cobertura_id: '',
      categoria: 'operativo',
      concepto: '',
      descripcion: '',
      monto: '',
      fecha_gasto: new Date().toISOString().split('T')[0],
      proveedor: '',
      usuario_registro_id: user.id,
      estado: 'registrado',
      observaciones: ''
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingGasto(null);
  };

  const getEstadoBadge = (estado) => {
    const colors = {
      registrado: 'bg-yellow-100 text-yellow-800',
      aprobado: 'bg-blue-100 text-blue-800',
      pagado: 'bg-green-100 text-green-800'
    };
    const labels = {
      registrado: 'Registrado',
      aprobado: 'Aprobado',
      pagado: 'Pagado'
    };
    return { color: colors[estado] || 'bg-gray-100 text-gray-800', label: labels[estado] || estado };
  };

  const getCategoriaBadge = (categoria) => {
    const colors = {
      operativo: 'bg-purple-100 text-purple-800',
      administrativo: 'bg-indigo-100 text-indigo-800',
      equipo: 'bg-orange-100 text-orange-800',
      otro: 'bg-gray-100 text-gray-800'
    };
    const labels = {
      operativo: 'Operativo',
      administrativo: 'Administrativo',
      equipo: 'Equipo',
      otro: 'Otro'
    };
    return { color: colors[categoria] || 'bg-gray-100 text-gray-800', label: labels[categoria] || categoria };
  };

  const filteredGastos = gastos.filter(gasto => {
    const matchCategoria = filterCategoria === 'todos' || gasto.categoria === filterCategoria;
    const matchEstado = filterEstado === 'todos' || gasto.estado === filterEstado;
    return matchCategoria && matchEstado;
  });

  // Calcular totales
  const totalGastos = filteredGastos.reduce((sum, g) => sum + parseFloat(g.monto), 0);
  const gastosPorCategoria = {
    operativo: gastos.filter(g => g.categoria === 'operativo').reduce((sum, g) => sum + parseFloat(g.monto), 0),
    administrativo: gastos.filter(g => g.categoria === 'administrativo').reduce((sum, g) => sum + parseFloat(g.monto), 0),
    equipo: gastos.filter(g => g.categoria === 'equipo').reduce((sum, g) => sum + parseFloat(g.monto), 0),
    otro: gastos.filter(g => g.categoria === 'otro').reduce((sum, g) => sum + parseFloat(g.monto), 0)
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Cargando...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <button
              onClick={() => navigate('/dashboard')}
              className="text-blue-600 hover:text-blue-800 mb-2"
            >
              ← Volver al Dashboard
            </button>
            <h1 className="text-2xl font-bold text-gray-900">Gestión de Gastos</h1>
          </div>
          <button
            onClick={openNewModal}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            + Registrar Gasto
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow">
            <p className="text-sm text-gray-600">Total Gastos</p>
            <p className="text-2xl font-bold text-gray-900">${totalGastos.toLocaleString()}</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg shadow">
            <p className="text-sm text-purple-600">Operativo</p>
            <p className="text-xl font-bold text-purple-700">${gastosPorCategoria.operativo.toLocaleString()}</p>
          </div>
          <div className="bg-indigo-50 p-4 rounded-lg shadow">
            <p className="text-sm text-indigo-600">Administrativo</p>
            <p className="text-xl font-bold text-indigo-700">${gastosPorCategoria.administrativo.toLocaleString()}</p>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg shadow">
            <p className="text-sm text-orange-600">Equipo</p>
            <p className="text-xl font-bold text-orange-700">${gastosPorCategoria.equipo.toLocaleString()}</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg shadow">
            <p className="text-sm text-gray-600">Otro</p>
            <p className="text-xl font-bold text-gray-700">${gastosPorCategoria.otro.toLocaleString()}</p>
          </div>
        </div>

        {/* Filtros */}
        <div className="mb-4 flex gap-4">
          <select
            value={filterCategoria}
            onChange={(e) => setFilterCategoria(e.target.value)}
            className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="todos">Todas las categorías</option>
            <option value="operativo">Operativo</option>
            <option value="administrativo">Administrativo</option>
            <option value="equipo">Equipo</option>
            <option value="otro">Otro</option>
          </select>
          <select
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value)}
            className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="todos">Todos los estados</option>
            <option value="registrado">Registrado</option>
            <option value="aprobado">Aprobado</option>
            <option value="pagado">Pagado</option>
          </select>
        </div>

        {/* Tabla */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Categoría</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Concepto</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Proveedor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Monto</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredGastos.map((gasto) => {
                const estadoBadge = getEstadoBadge(gasto.estado);
                const categoriaBadge = getCategoriaBadge(gasto.categoria);
                return (
                  <tr key={gasto.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">{gasto.fecha_gasto}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${categoriaBadge.color}`}>
                        {categoriaBadge.label}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium">{gasto.concepto}</p>
                        {gasto.cobertura && (
                          <p className="text-xs text-gray-500">Cobertura: {gasto.cobertura.nombre_evento}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">{gasto.proveedor || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-red-600">
                      ${parseFloat(gasto.monto).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${estadoBadge.color}`}>
                        {estadoBadge.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleEdit(gasto)}
                        className="text-blue-600 hover:text-blue-800 mr-3"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(gasto.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          
          {filteredGastos.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No se encontraron gastos
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-4">
                {editingGasto ? 'Editar Gasto' : 'Registrar Gasto'}
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Categoría *</label>
                    <select
                      name="categoria"
                      value={formData.categoria}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      required
                    >
                      <option value="operativo">Operativo</option>
                      <option value="administrativo">Administrativo</option>
                      <option value="equipo">Equipo</option>
                      <option value="otro">Otro</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Estado</label>
                    <select
                      name="estado"
                      value={formData.estado}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                      <option value="registrado">Registrado</option>
                      <option value="aprobado">Aprobado</option>
                      <option value="pagado">Pagado</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Cobertura (Opcional)</label>
                  <select
                    name="cobertura_id"
                    value={formData.cobertura_id}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="">Sin cobertura asociada</option>
                    {coberturas.map(cobertura => (
                      <option key={cobertura.id} value={cobertura.id}>
                        {cobertura.nombre_evento} - {cobertura.fecha_evento}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Concepto *</label>
                  <input
                    type="text"
                    name="concepto"
                    value={formData.concepto}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Ej: Compra de baterías para cámaras"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Descripción</label>
                  <textarea
                    name="descripcion"
                    value={formData.descripcion}
                    onChange={handleInputChange}
                    rows="2"
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Monto *</label>
                    <input
                      type="number"
                      name="monto"
                      value={formData.monto}
                      onChange={handleInputChange}
                      step="0.01"
                      min="0"
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Fecha del Gasto *</label>
                    <input
                      type="date"
                      name="fecha_gasto"
                      value={formData.fecha_gasto}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Proveedor</label>
                  <input
                    type="text"
                    name="proveedor"
                    value={formData.proveedor}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Nombre del proveedor o tienda"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Observaciones</label>
                  <textarea
                    name="observaciones"
                    value={formData.observaciones}
                    onChange={handleInputChange}
                    rows="2"
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    {editingGasto ? 'Actualizar' : 'Guardar'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Gastos;