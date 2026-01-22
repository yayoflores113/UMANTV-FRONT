import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import finanzasService from '../services/finanzasService';
import coberturaService from '../services/coberturaService';
import usuarioService from '../services/usuarioService';
import clienteService from '../services/clienteService';
import contratoService from '../services/contratoService';
import showToast from '../utils/toast';
import { generarPDF, generarExcel } from '../utils/reportes';

const Finanzas = () => {
  const [activeTab, setActiveTab] = useState('anticipos');
  const [anticipos, setAnticipos] = useState([]);
  const [pagos, setPagos] = useState([]);
  const [viaticos, setViaticos] = useState([]);
  const [coberturas, setCoberturas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [contratos, setContratos] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [showAnticipoModal, setShowAnticipoModal] = useState(false);
  const [showPagoModal, setShowPagoModal] = useState(false);
  const [showViaticoModal, setShowViaticoModal] = useState(false);
  const [selectedAnticipo, setSelectedAnticipo] = useState(null);
  
  // Filtros
  const [filterFecha, setFilterFecha] = useState('todos');
  const [filterEstado, setFilterEstado] = useState('todos');
  
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [
        anticiposData, 
        pagosData, 
        viaticosData, 
        coberturasData, 
        usuariosData,
        clientesData,
        contratosData
      ] = await Promise.all([
        finanzasService.getAnticipos(),
        finanzasService.getPagos(),
        finanzasService.getViaticos(),
        coberturaService.getAll(),
        usuarioService.getAll(),
        clienteService.getAll(),
        contratoService.getAll()
      ]);
      
      setAnticipos(anticiposData);
      setPagos(pagosData);
      setViaticos(viaticosData);
      setCoberturas(coberturasData);
      setUsuarios(usuariosData);
      setClientes(clientesData);
      setContratos(contratosData);
      setLoading(false);
    } catch (error) {
      console.error('Error al cargar datos:', error);
      setLoading(false);
    }
  };

  const openPagoModal = (anticipo) => {
    setSelectedAnticipo(anticipo);
    setShowPagoModal(true);
  };

  const openViaticoModal = (anticipo = null) => {
    setSelectedAnticipo(anticipo);
    setShowViaticoModal(true);
  };

  const getFilteredPagos = () => {
    const now = new Date();
    let filtered = pagos;

    if (filterFecha === 'hoy') {
      const today = now.toISOString().split('T')[0];
      filtered = pagos.filter(p => p.fecha_pago === today);
    } else if (filterFecha === 'semana') {
      const weekAgo = new Date(now.setDate(now.getDate() - 7));
      filtered = pagos.filter(p => new Date(p.fecha_pago) >= weekAgo);
    } else if (filterFecha === 'mes') {
      const monthAgo = new Date(now.setMonth(now.getMonth() - 1));
      filtered = pagos.filter(p => new Date(p.fecha_pago) >= monthAgo);
    }

    if (filterEstado !== 'todos') {
      filtered = filtered.filter(p => p.estado === filterEstado);
    }

    return filtered;
  };

  const getEstadoBadge = (estado) => {
    const colors = {
      pendiente: 'bg-yellow-100 text-yellow-800',
      autorizado: 'bg-blue-100 text-blue-800',
      rechazado: 'bg-red-100 text-red-800',
      liquidado: 'bg-green-100 text-green-800',
      completado: 'bg-green-100 text-green-800'
    };
    return colors[estado] || 'bg-gray-100 text-gray-800';
  };

  // FUNCIONES DE EXPORTACIÓN
  const exportarPDFCompleto = () => {
    generarPDF.finanzasCompleto(anticipos, pagos, clientes, contratos);
    showToast.success('PDF generado exitosamente');
  };

  const exportarExcelCompleto = () => {
    generarExcel.finanzasCompleto(anticipos, pagos, clientes, contratos);
    showToast.success('Excel generado exitosamente');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-blue-600 hover:text-blue-800 mb-2"
          >
            ← Volver al Dashboard
          </button>
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Gestión Financiera Completa</h1>
              <p className="text-sm text-gray-600 mt-1">
                Anticipos, Pagos y Viáticos unificados
              </p>
            </div>
            {/* Botones de exportación */}
            <div className="flex gap-2">
              <button
                onClick={exportarPDFCompleto}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition flex items-center gap-2"
              >
                📄 Exportar PDF
              </button>
              <button
                onClick={exportarExcelCompleto}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition flex items-center gap-2"
              >
                📊 Exportar Excel
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-white rounded-lg shadow">
          {/* Tab Headers */}
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('anticipos')}
                className={`px-6 py-4 text-sm font-medium border-b-2 ${
                  activeTab === 'anticipos'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                💰 Gestión de Anticipos
              </button>
              <button
                onClick={() => setActiveTab('historial')}
                className={`px-6 py-4 text-sm font-medium border-b-2 ${
                  activeTab === 'historial'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                📊 Historial de Pagos
              </button>
              <button
                onClick={() => setActiveTab('viaticos')}
                className={`px-6 py-4 text-sm font-medium border-b-2 ${
                  activeTab === 'viaticos'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                🚗 Viáticos
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
         {/* TAB 1: GESTIÓN DE ANTICIPOS */}
            {activeTab === 'anticipos' && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold">Anticipos Activos</h2>
                  <button
                    onClick={() => setShowAnticipoModal(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                  >
                    + Crear Anticipo
                  </button>
                </div>

                <div className="space-y-4">
                  {anticipos.map((anticipo) => {
                    const montoTotal = parseFloat(anticipo.monto_total_trabajo || anticipo.monto);
                    const pagosAnticipo = pagos.filter(p => p.anticipo_id === anticipo.id);
                    const totalPagado = pagosAnticipo.reduce((sum, p) => sum + parseFloat(p.monto), 0);
                    const saldoPendiente = montoTotal - totalPagado;

                    // Funciones de exportación individual
                    const descargarPDFAnticipo = () => {
                      generarPDF.anticipoIndividual(anticipo, pagosAnticipo, clientes, contratos);
                      showToast.success('PDF del anticipo generado');
                    };

                    const descargarExcelAnticipo = () => {
                      generarExcel.anticipoIndividual(anticipo, pagosAnticipo, clientes, contratos);
                      showToast.success('Excel del anticipo generado');
                    };

                    return (
                      <div key={anticipo.id} className="border rounded-lg p-4 bg-gray-50">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-semibold text-lg">{anticipo.concepto}</h3>
                              <span className={`px-2 py-1 text-xs rounded-full ${getEstadoBadge(anticipo.estado)}`}>
                                {anticipo.estado}
                              </span>
                            </div>
                            
                            <div className="grid grid-cols-4 gap-4 text-sm">
                              <div>
                                <p className="text-gray-600">Solicitante</p>
                                <p className="font-medium">{anticipo.solicitante?.nombre_completo}</p>
                              </div>
                              <div>
                                <p className="text-gray-600">Monto Total</p>
                                <p className="font-medium text-lg">${montoTotal.toLocaleString()}</p>
                              </div>
                              <div>
                                <p className="text-gray-600">Total Pagado</p>
                                <p className="font-medium text-green-600">${totalPagado.toLocaleString()}</p>
                                <p className="text-xs text-gray-500">({pagosAnticipo.length} pago{pagosAnticipo.length !== 1 ? 's' : ''})</p>
                              </div>
                              <div>
                                <p className="text-gray-600">Saldo Pendiente</p>
                                <p className={`font-medium ${saldoPendiente > 0 ? 'text-orange-600' : 'text-green-600'}`}>
                                  ${saldoPendiente.toLocaleString()}
                                </p>
                                {saldoPendiente === 0 && (
                                  <p className="text-xs text-green-600">✓ Liquidado</p>
                                )}
                              </div>
                            </div>

                            {pagosAnticipo.length > 0 && (
                              <div className="mt-3 pt-3 border-t">
                                <p className="text-xs text-gray-600 mb-2">Historial de Pagos:</p>
                                <div className="space-y-1">
                                  {pagosAnticipo.map((pago, idx) => (
                                    <div key={pago.id} className="text-xs bg-white p-2 rounded flex justify-between items-center">
                                      <div>
                                        <span className="font-medium">
                                          {idx === 0 ? '💰 Anticipo Inicial' : `💵 Pago #${idx}`}
                                        </span>
                                        <span className="text-gray-500 ml-2">• {pago.fecha_pago}</span>
                                        <span className="text-gray-500 ml-2">• {pago.metodo_pago}</span>
                                      </div>
                                      <span className="font-medium text-green-600">${parseFloat(pago.monto).toLocaleString()}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="flex flex-col gap-2 ml-4">
                            {/* Botones de descarga individual */}
                            <button
                              onClick={descargarPDFAnticipo}
                              className="bg-red-600 text-white px-3 py-2 rounded text-sm hover:bg-red-700 flex items-center gap-1 justify-center whitespace-nowrap"
                              title="Descargar PDF de este anticipo"
                            >
                              📄 PDF
                            </button>
                            <button
                              onClick={descargarExcelAnticipo}
                              className="bg-green-600 text-white px-3 py-2 rounded text-sm hover:bg-green-700 flex items-center gap-1 justify-center whitespace-nowrap"
                              title="Descargar Excel de este anticipo"
                            >
                              📊 Excel
                            </button>

                            {/* Separador visual */}
                            <div className="border-t my-1"></div>

                            {anticipo.estado === 'pendiente' && (
                              <button
                                onClick={async () => {
                                  if (window.confirm('¿Autorizar este anticipo?')) {
                                    showToast.promise(
                                      finanzasService.autorizarAnticipo(anticipo.id, {
                                        usuario_autorizador_id: user.id,
                                        observaciones: 'Autorizado'
                                      }),
                                      {
                                        loading: 'Autorizando anticipo...',
                                        success: '¡Anticipo autorizado exitosamente!',
                                        error: 'Error al autorizar'
                                      }
                                    ).then(() => loadData());
                                  }
                                }}
                                className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                              >
                                ✓ Autorizar
                              </button>
                            )}
                            {anticipo.estado === 'autorizado' && saldoPendiente > 0 && (
                              <>
                                <button
                                  onClick={() => openPagoModal(anticipo)}
                                  className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                                >
                                  💵 Registrar Pago
                                </button>
                                <button
                                  onClick={() => openViaticoModal(anticipo)}
                                  className="bg-purple-600 text-white px-3 py-1 rounded text-sm hover:bg-purple-700"
                                >
                                  🚗 Agregar Viático
                                </button>
                              </>
                            )}
                            {saldoPendiente === 0 && (
                              <div className="bg-green-100 text-green-800 px-3 py-2 rounded text-xs font-medium text-center">
                                ✓ Liquidado<br/>Completamente
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 2: HISTORIAL DE PAGOS */}
            {activeTab === 'historial' && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold">Historial de Pagos</h2>
                  <div className="flex gap-2">
                    <select
                      value={filterFecha}
                      onChange={(e) => setFilterFecha(e.target.value)}
                      className="px-3 py-2 border rounded-lg"
                    >
                      <option value="todos">Todos</option>
                      <option value="hoy">Hoy</option>
                      <option value="semana">Última Semana</option>
                      <option value="mes">Último Mes</option>
                    </select>
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow overflow-hidden">
                  <table className="min-w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Beneficiario</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Concepto</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Monto</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Método</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {getFilteredPagos().map((pago) => (
                        <tr key={pago.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">{pago.fecha_pago}</td>
                          <td className="px-6 py-4 whitespace-nowrap">{pago.beneficiario}</td>
                          <td className="px-6 py-4">{pago.concepto}</td>
                          <td className="px-6 py-4 whitespace-nowrap font-medium text-green-600">
                            ${parseFloat(pago.monto).toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap capitalize">{pago.metodo_pago}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Total Pagado</p>
                    <p className="text-2xl font-bold text-blue-600">
                      ${getFilteredPagos().reduce((sum, p) => sum + parseFloat(p.monto), 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Pagos Completados</p>
                    <p className="text-2xl font-bold text-green-600">
                      {getFilteredPagos().filter(p => p.estado === 'completado').length}
                    </p>
                  </div>
                  <div className="bg-yellow-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Pagos Pendientes</p>
                    <p className="text-2xl font-bold text-yellow-600">
                      {getFilteredPagos().filter(p => p.estado === 'pendiente').length}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: VIÁTICOS */}
            {activeTab === 'viaticos' && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold">Viáticos Registrados</h2>
                  <button
                    onClick={() => openViaticoModal()}
                    className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
                  >
                    + Registrar Viático
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {viaticos.map((viatico) => (
                    <div key={viatico.id} className="border rounded-lg p-4 bg-white">
                      <div className="flex justify-between">
                        <div>
                          <h3 className="font-semibold">{viatico.concepto}</h3>
                          <p className="text-sm text-gray-600">Usuario: {viatico.usuario?.nombre_completo}</p>
                          <p className="text-sm text-gray-600">Tipo: {viatico.tipo}</p>
                          <p className="text-sm text-gray-600">Fecha: {viatico.fecha_asignacion}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-purple-600">
                            ${parseFloat(viatico.monto).toLocaleString()}
                          </p>
                          <span className={`px-2 py-1 text-xs rounded-full ${getEstadoBadge(viatico.estado)}`}>
                            {viatico.estado}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODALES */}
      {showAnticipoModal && (
        <ModalCrearAnticipo
          coberturas={coberturas}
          usuarios={usuarios}
          user={user}
          onClose={() => setShowAnticipoModal(false)}
          onSuccess={loadData}
        />
      )}

      {showPagoModal && selectedAnticipo && (
        <ModalRegistrarPago
          anticipo={selectedAnticipo}
          onClose={() => {
            setShowPagoModal(false);
            setSelectedAnticipo(null);
          }}
          onSuccess={loadData}
        />
      )}

      {showViaticoModal && (
        <ModalRegistrarViatico
          anticipo={selectedAnticipo}
          coberturas={coberturas}
          usuarios={usuarios}
          onClose={() => {
            setShowViaticoModal(false);
            setSelectedAnticipo(null);
          }}
          onSuccess={loadData}
        />
      )}
    </div>
  );
};

// ========================================
// COMPONENTE: MODAL CREAR ANTICIPO
// ========================================
const ModalCrearAnticipo = ({ coberturas, usuarios, user, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    cobertura_id: '',
    usuario_solicitante_id: user.id,
    monto_total_trabajo: '',
    monto: '',
    fecha_solicitud: new Date().toISOString().split('T')[0],
    concepto: '',
    observaciones: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const createPromise = async () => {
      const anticipoCreado = await finanzasService.createAnticipo(formData);
      await finanzasService.autorizarAnticipo(anticipoCreado.anticipo.id, {
        usuario_autorizador_id: user.id,
        observaciones: 'Autorizado automáticamente al crear'
      });
      await finanzasService.createPago({
        anticipo_id: anticipoCreado.anticipo.id,
        tipo_pago: 'contrato',
        beneficiario: formData.usuario_solicitante_id === user.id 
          ? user.nombre_completo 
          : usuarios.find(u => u.id === parseInt(formData.usuario_solicitante_id))?.nombre_completo || '',
        monto: formData.monto,
        fecha_pago: formData.fecha_solicitud,
        metodo_pago: 'transferencia',
        concepto: `Anticipo inicial - ${formData.concepto}`,
        estado: 'completado'
      });
    };

    showToast.promise(createPromise(), {
      loading: 'Creando anticipo...',
      success: '¡Anticipo creado y primer pago registrado exitosamente!',
      error: (err) => `Error: ${err.response?.data?.message || err.message}`
    }).then(() => {
      onSuccess();
      onClose();
    }).catch(() => {});
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-4">Crear Nuevo Anticipo</h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Cobertura (Opcional)</label>
              <select
                value={formData.cobertura_id}
                onChange={(e) => setFormData({...formData, cobertura_id: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option value="">Sin cobertura</option>
                {coberturas.map(c => (
                  <option key={c.id} value={c.id}>{c.nombre_evento}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Solicitante</label>
              <select
                value={formData.usuario_solicitante_id}
                onChange={(e) => setFormData({...formData, usuario_solicitante_id: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg"
                required
              >
                {usuarios.map(u => (
                  <option key={u.id} value={u.id}>{u.nombre_completo}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Monto Total del Trabajo *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.monto_total_trabajo}
                  onChange={(e) => setFormData({...formData, monto_total_trabajo: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Anticipo Inicial *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.monto}
                  onChange={(e) => setFormData({...formData, monto: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg"
                  required
                />
              </div>
            </div>

            {formData.monto_total_trabajo && formData.monto && (
              <div className="bg-blue-50 p-3 rounded">
                <p className="text-sm">Saldo a liquidar: <strong>${(parseFloat(formData.monto_total_trabajo) - parseFloat(formData.monto)).toLocaleString()}</strong></p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-1">Concepto *</label>
              <textarea
                value={formData.concepto}
                onChange={(e) => setFormData({...formData, concepto: e.target.value})}
                rows="3"
                className="w-full px-3 py-2 border rounded-lg"
                required
              />
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={onClose} className="px-4 py-2 border rounded-lg">
                Cancelar
              </button>
              <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg">
                Crear Anticipo
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// ========================================
// COMPONENTE: MODAL REGISTRAR PAGO
// ========================================
const ModalRegistrarPago = ({ anticipo, onClose, onSuccess }) => {
  const montoTotal = parseFloat(anticipo.monto_total_trabajo || anticipo.monto);
  const [formData, setFormData] = useState({
    anticipo_id: anticipo.id,
    tipo_pago: 'contrato',
    beneficiario: anticipo.solicitante?.nombre_completo || '',
    monto: '',
    fecha_pago: new Date().toISOString().split('T')[0],
    metodo_pago: 'transferencia',
    referencia: '',
    concepto: `Pago de anticipo - ${anticipo.concepto}`,
    estado: 'completado'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const registrarPagoPromise = async () => {
      const pagosActuales = await finanzasService.getPagos();
      const pagosAnticipo = pagosActuales.filter(p => p.anticipo_id === anticipo.id);
      const totalPagadoActual = pagosAnticipo.reduce((sum, p) => sum + parseFloat(p.monto), 0);
      const nuevoTotalPagado = totalPagadoActual + parseFloat(formData.monto);
      
      await finanzasService.createPago(formData);
      
      if (nuevoTotalPagado >= montoTotal && anticipo.estado !== 'liquidado') {
        try {
          await finanzasService.updateAnticipo(anticipo.id, { 
            estado: 'liquidado'
          });
        } catch (error) {
          console.log('Nota: El pago se registró correctamente.');
        }
      }
    };

    showToast.promise(registrarPagoPromise(), {
      loading: 'Registrando pago...',
      success: '¡Pago registrado exitosamente!',
      error: (err) => `Error: ${err.response?.data?.message || err.message}`
    }).then(() => {
      onSuccess();
      onClose();
    }).catch(() => {});
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full">
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-4">Registrar Pago</h2>
          
          <div className="bg-gray-50 p-4 rounded-lg mb-4">
            <p className="text-sm text-gray-600">Anticipo: <strong>{anticipo.concepto}</strong></p>
            <p className="text-sm text-gray-600">Monto Total: <strong>${montoTotal.toLocaleString()}</strong></p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Monto del Pago *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.monto}
                  onChange={(e) => setFormData({...formData, monto: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Fecha *</label>
                <input
                  type="date"
                  value={formData.fecha_pago}
                  onChange={(e) => setFormData({...formData, fecha_pago: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Método de Pago *</label>
              <select
                value={formData.metodo_pago}
                onChange={(e) => setFormData({...formData, metodo_pago: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option value="efectivo">Efectivo</option>
                <option value="transferencia">Transferencia</option>
                <option value="cheque">Cheque</option>
                <option value="tarjeta">Tarjeta</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Referencia</label>
              <input
                type="text"
                value={formData.referencia}
                onChange={(e) => setFormData({...formData, referencia: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg"
                placeholder="Folio, número de transferencia, etc."
              />
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={onClose} className="px-4 py-2 border rounded-lg">
                Cancelar
              </button>
              <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-lg">
                Registrar Pago
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// ========================================
// COMPONENTE: MODAL REGISTRAR VIÁTICO
// ========================================
const ModalRegistrarViatico = ({ anticipo, coberturas, usuarios, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    cobertura_id: anticipo?.cobertura_id || '',
    usuario_id: anticipo?.usuario_solicitante_id || '',
    monto: '',
    fecha_asignacion: new Date().toISOString().split('T')[0],
    concepto: anticipo ? `Viático para ${anticipo.concepto}` : '',
    tipo: 'mixto',
    estado: 'asignado'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    showToast.promise(finanzasService.createViatico(formData), {
      loading: 'Registrando viático...',
      success: '¡Viático registrado exitosamente!',
      error: (err) => `Error: ${err.response?.data?.message || err.message}`
    }).then(() => {
      onSuccess();
      onClose();
    }).catch(() => {});
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full">
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-4">Registrar Viático</h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Usuario *</label>
              <select
                value={formData.usuario_id}
                onChange={(e) => setFormData({...formData, usuario_id: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg"
                required
              >
                <option value="">Seleccione usuario</option>
                {usuarios.map(u => (
                  <option key={u.id} value={u.id}>{u.nombre_completo}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Monto *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.monto}
                  onChange={(e) => setFormData({...formData, monto: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Tipo *</label>
                <select
                  value={formData.tipo}
                  onChange={(e) => setFormData({...formData, tipo: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="transporte">Transporte</option>
                  <option value="hospedaje">Hospedaje</option>
                  <option value="alimentacion">Alimentación</option>
                  <option value="mixto">Mixto</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Concepto *</label>
              <textarea
                value={formData.concepto}
                onChange={(e) => setFormData({...formData, concepto: e.target.value})}
                rows="2"
                className="w-full px-3 py-2 border rounded-lg"
                required
              />
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={onClose} className="px-4 py-2 border rounded-lg">
                Cancelar
              </button>
              <button type="submit" className="px-4 py-2 bg-purple-600 text-white rounded-lg">
                Registrar Viático
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Finanzas;