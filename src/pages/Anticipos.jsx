import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import anticipoService from '../services/anticipoService';
import coberturaService from '../services/coberturaService';
import usuarioService from '../services/usuarioService';

const Anticipos = () => {
  const [anticipos, setAnticipos] = useState([]);
  const [coberturas, setCoberturas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterEstado, setFilterEstado] = useState('todos');
  const [showModal, setShowModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [selectedAnticipo, setSelectedAnticipo] = useState(null);
  const [authAction, setAuthAction] = useState('');
  const [authData, setAuthData] = useState({ observaciones: '' });
  const [editingAnticipo, setEditingAnticipo] = useState(null);
  const [formData, setFormData] = useState({
    cobertura_id: '',
    usuario_solicitante_id: '',
    monto_total_trabajo: '',      // NUEVO
    monto: '',                     // Este es el anticipo
    porcentaje_anticipo: '40',     // NUEVO - para cálculo automático
    fecha_solicitud: new Date().toISOString().split('T')[0],
    concepto: '',
    observaciones: ''
  });

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [anticiposData, coberturasData, usuariosData] = await Promise.all([
        anticipoService.getAll(),
        coberturaService.getAll(),
        usuarioService.getAll()
      ]);
      setAnticipos(anticiposData);
      setCoberturas(coberturasData);
      setUsuarios(usuariosData);
      setLoading(false);
    } catch (error) {
      console.error('Error al cargar datos:', error);
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let newFormData = { ...formData, [name]: value };

    // Cálculo automático del anticipo basado en porcentaje
    if (name === 'porcentaje_anticipo' && formData.monto_total_trabajo) {
      const porcentaje = parseFloat(value) || 0;
      const total = parseFloat(formData.monto_total_trabajo);
      const anticipo = (total * porcentaje / 100).toFixed(2);
      newFormData.monto = anticipo;
    }

    // Cálculo del porcentaje si cambia el monto del anticipo
    if (name === 'monto' && formData.monto_total_trabajo) {
      const anticipo = parseFloat(value) || 0;
      const total = parseFloat(formData.monto_total_trabajo);
      const porcentaje = total > 0 ? ((anticipo / total) * 100).toFixed(1) : 0;
      newFormData.porcentaje_anticipo = porcentaje;
    }

    // Si cambia el monto total, recalcular el anticipo
    if (name === 'monto_total_trabajo' && formData.porcentaje_anticipo) {
      const total = parseFloat(value) || 0;
      const porcentaje = parseFloat(formData.porcentaje_anticipo);
      const anticipo = (total * porcentaje / 100).toFixed(2);
      newFormData.monto = anticipo;
    }

    setFormData(newFormData);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const montoTotal = parseFloat(formData.monto_total_trabajo);
    const montoAnticipo = parseFloat(formData.monto);
    
    if (montoAnticipo > montoTotal) {
      alert('El anticipo no puede ser mayor al monto total del trabajo');
      return;
    }

    try {
      // Calcular el saldo pendiente
      const saldoPendiente = montoTotal - montoAnticipo;
      
      const dataToSend = {
        ...formData,
        saldo_pendiente: saldoPendiente
      };

      if (editingAnticipo) {
        await anticipoService.update(editingAnticipo.id, dataToSend);
      } else {
        await anticipoService.create(dataToSend);
      }
      loadData();
      closeModal();
    } catch (error) {
      console.error('Error al guardar anticipo:', error);
      alert(error.response?.data?.message || 'Error al guardar el anticipo');
    }
  };

  const handleEdit = (anticipo) => {
    setEditingAnticipo(anticipo);
    
    const formatDate = (date) => {
      if (!date) return '';
      return date.split('T')[0];
    };
    
    // Calcular el porcentaje
    const porcentaje = anticipo.monto_total_trabajo 
      ? ((parseFloat(anticipo.monto) / parseFloat(anticipo.monto_total_trabajo)) * 100).toFixed(1)
      : '40';
    
    setFormData({
      cobertura_id: anticipo.cobertura_id || '',
      usuario_solicitante_id: anticipo.usuario_solicitante_id,
      monto_total_trabajo: anticipo.monto_total_trabajo || '',
      monto: anticipo.monto,
      porcentaje_anticipo: porcentaje,
      fecha_solicitud: formatDate(anticipo.fecha_solicitud),
      concepto: anticipo.concepto,
      observaciones: anticipo.observaciones || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Está seguro de eliminar este anticipo?')) {
      try {
        await anticipoService.delete(id);
        loadData();
      } catch (error) {
        console.error('Error al eliminar anticipo:', error);
        alert(error.response?.data?.message || 'Error al eliminar el anticipo');
      }
    }
  };

  const openAuthModal = (anticipo, action) => {
    setSelectedAnticipo(anticipo);
    setAuthAction(action);
    setAuthData({ observaciones: '' });
    setShowAuthModal(true);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        usuario_autorizador_id: user.id,
        observaciones: authData.observaciones
      };

      if (authAction === 'autorizar') {
        await anticipoService.autorizar(selectedAnticipo.id, data);
      } else {
        await anticipoService.rechazar(selectedAnticipo.id, data);
      }

      loadData();
      setShowAuthModal(false);
    } catch (error) {
      console.error('Error al procesar anticipo:', error);
      alert(error.response?.data?.message || 'Error al procesar el anticipo');
    }
  };

  const openNewModal = () => {
    setEditingAnticipo(null);
    setFormData({
      cobertura_id: '',
      usuario_solicitante_id: user.id,
      monto_total_trabajo: '',
      monto: '',
      porcentaje_anticipo: '40',
      fecha_solicitud: new Date().toISOString().split('T')[0],
      concepto: '',
      observaciones: ''
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingAnticipo(null);
  };

  const getEstadoBadge = (estado) => {
    const colors = {
      pendiente: 'bg-yellow-100 text-yellow-800',
      autorizado: 'bg-green-100 text-green-800',
      rechazado: 'bg-red-100 text-red-800',
      liquidado: 'bg-blue-100 text-blue-800'
    };
    const labels = {
      pendiente: 'Pendiente',
      autorizado: 'Autorizado',
      rechazado: 'Rechazado',
      liquidado: 'Liquidado'
    };
    return { color: colors[estado] || 'bg-gray-100 text-gray-800', label: labels[estado] || estado };
  };

  const filteredAnticipos = anticipos.filter(anticipo => 
    filterEstado === 'todos' || anticipo.estado === filterEstado
  );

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
            <h1 className="text-2xl font-bold text-gray-900">Gestión de Anticipos</h1>
          </div>
          <button
            onClick={openNewModal}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            + Solicitar Anticipo
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Filtros */}
        <div className="mb-4">
          <select
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value)}
            className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="todos">Todos los estados</option>
            <option value="pendiente">Pendiente</option>
            <option value="autorizado">Autorizado</option>
            <option value="rechazado">Rechazado</option>
            <option value="liquidado">Liquidado</option>
          </select>
        </div>

        {/* Tabla */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Solicitante</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cobertura</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Concepto</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Monto Total</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Anticipo</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Saldo</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredAnticipos.map((anticipo) => {
                const estadoBadge = getEstadoBadge(anticipo.estado);
                const montoTotal = parseFloat(anticipo.monto_total_trabajo || 0);
                const montoAnticipo = parseFloat(anticipo.monto || 0);
                const saldo = parseFloat(anticipo.saldo_pendiente || (montoTotal - montoAnticipo));
                const porcentaje = montoTotal > 0 ? ((montoAnticipo / montoTotal) * 100).toFixed(0) : 0;
                
                return (
                  <tr key={anticipo.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">{anticipo.fecha_solicitud}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{anticipo.solicitante?.nombre_completo}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {anticipo.cobertura?.nombre_evento || 'Sin cobertura'}
                    </td>
                    <td className="px-6 py-4">{anticipo.concepto}</td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium">
                      ${montoTotal.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="font-medium text-blue-600">
                          ${montoAnticipo.toLocaleString()}
                        </span>
                        <span className="text-xs text-gray-500">
                          {porcentaje}% del total
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-orange-600">
                      ${saldo.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${estadoBadge.color}`}>
                        {estadoBadge.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {anticipo.estado === 'pendiente' && (
                        <>
                          <button
                            onClick={() => openAuthModal(anticipo, 'autorizar')}
                            className="text-green-600 hover:text-green-800 mr-3"
                          >
                            Autorizar
                          </button>
                          <button
                            onClick={() => openAuthModal(anticipo, 'rechazar')}
                            className="text-red-600 hover:text-red-800 mr-3"
                          >
                            Rechazar
                          </button>
                          <button
                            onClick={() => handleEdit(anticipo)}
                            className="text-blue-600 hover:text-blue-800 mr-3"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => handleDelete(anticipo.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            Eliminar
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          
          {filteredAnticipos.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No se encontraron anticipos
            </div>
          )}
        </div>
      </div>

      {/* Modal Crear/Editar */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-4">
                {editingAnticipo ? 'Editar Anticipo' : 'Solicitar Anticipo'}
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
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
                  <label className="block text-sm font-medium mb-1">Solicitante</label>
                  <select
                    name="usuario_solicitante_id"
                    value={formData.usuario_solicitante_id}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  >
                    <option value="">Seleccione un usuario</option>
                    {usuarios.map(usuario => (
                      <option key={usuario.id} value={usuario.id}>
                        {usuario.nombre_completo}
                      </option>
                    ))}
                  </select>
                </div>

                {/* SECCIÓN DE MONTOS - MEJORADA */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-semibold text-blue-900 mb-3">💰 Montos y Anticipo</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Monto Total del Trabajo *</label>
                      <input
                        type="number"
                        name="monto_total_trabajo"
                        value={formData.monto_total_trabajo}
                        onChange={handleInputChange}
                        step="0.01"
                        min="0"
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="Ej: 50000.00"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">Porcentaje de Anticipo *</label>
                        <div className="relative">
                          <input
                            type="number"
                            name="porcentaje_anticipo"
                            value={formData.porcentaje_anticipo}
                            onChange={handleInputChange}
                            step="0.1"
                            min="0"
                            max="100"
                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder="40"
                            required
                          />
                          <span className="absolute right-3 top-2 text-gray-500">%</span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-1">Monto del Anticipo *</label>
                        <div className="relative">
                          <span className="absolute left-3 top-2 text-gray-500">$</span>
                          <input
                            type="number"
                            name="monto"
                            value={formData.monto}
                            onChange={handleInputChange}
                            step="0.01"
                            min="0"
                            className="w-full pl-8 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder="20000.00"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    {formData.monto_total_trabajo && formData.monto && (
                      <div className="bg-white rounded-lg p-3 border border-blue-200">
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-gray-600">Saldo pendiente:</span>
                          <span className="font-bold text-orange-600">
                            ${(parseFloat(formData.monto_total_trabajo) - parseFloat(formData.monto)).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Fecha Solicitud *</label>
                  <input
                    type="date"
                    name="fecha_solicitud"
                    value={formData.fecha_solicitud}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Concepto *</label>
                  <textarea
                    name="concepto"
                    value={formData.concepto}
                    onChange={handleInputChange}
                    rows="3"
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    required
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
                    {editingAnticipo ? 'Actualizar' : 'Solicitar'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Autorizar/Rechazar */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-4">
                {authAction === 'autorizar' ? 'Autorizar Anticipo' : 'Rechazar Anticipo'}
              </h2>
              
              <form onSubmit={handleAuthSubmit} className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600">Solicitante:</p>
                  <p className="font-medium">{selectedAnticipo?.solicitante?.nombre_completo}</p>
                  
                  <div className="grid grid-cols-2 gap-4 mt-3">
                    <div>
                      <p className="text-sm text-gray-600">Monto Total:</p>
                      <p className="font-medium">${parseFloat(selectedAnticipo?.monto_total_trabajo || 0).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Anticipo:</p>
                      <p className="font-medium text-blue-600">${parseFloat(selectedAnticipo?.monto || 0).toLocaleString()}</p>
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-600 mt-2">Saldo Pendiente:</p>
                  <p className="font-medium text-orange-600">
                    ${parseFloat(selectedAnticipo?.saldo_pendiente || 0).toLocaleString()}
                  </p>
                  
                  <p className="text-sm text-gray-600 mt-2">Concepto:</p>
                  <p className="text-sm">{selectedAnticipo?.concepto}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Observaciones {authAction === 'rechazar' ? '*' : ''}
                  </label>
                  <textarea
                    value={authData.observaciones}
                    onChange={(e) => setAuthData({ observaciones: e.target.value })}
                    rows="3"
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    required={authAction === 'rechazar'}
                  />
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAuthModal(false)}
                    className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className={`px-4 py-2 text-white rounded-lg ${
                      authAction === 'autorizar' 
                        ? 'bg-green-600 hover:bg-green-700' 
                        : 'bg-red-600 hover:bg-red-700'
                    }`}
                  >
                    {authAction === 'autorizar' ? 'Autorizar' : 'Rechazar'}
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

export default Anticipos;