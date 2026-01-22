import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import pagoService from '../services/pagoService';
import contratoService from '../services/contratoService';
import anticipoService from '../services/anticipoService';

const Pagos = () => {
  const [pagos, setPagos] = useState([]);
  const [contratos, setContratos] = useState([]);
  const [anticipos, setAnticipos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterEstado, setFilterEstado] = useState('todos');
  const [showModal, setShowModal] = useState(false);
  const [editingPago, setEditingPago] = useState(null);
  const [tipoLiquidacion, setTipoLiquidacion] = useState(null); // 'completa' o 'parcial'
  const [formData, setFormData] = useState({
    contrato_id: '',
    anticipo_id: '',
    tipo_pago: 'contrato',
    beneficiario: '',
    monto: '',
    fecha_pago: new Date().toISOString().split('T')[0],
    metodo_pago: 'transferencia',
    referencia: '',
    concepto: '',
    estado: 'completado',
    observaciones: ''
  });

  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [pagosData, contratosData, anticiposData] = await Promise.all([
        pagoService.getAll(),
        contratoService.getAll(),
        anticipoService.getAll()
      ]);
      setPagos(pagosData);
      setContratos(contratosData.filter(c => c.estado === 'activo'));
      setAnticipos(anticiposData.filter(a => a.estado === 'autorizado' || a.estado === 'abonado'));
      setLoading(false);
    } catch (error) {
      console.error('Error al cargar datos:', error);
      setLoading(false);
    }
  };

  // Función para calcular el saldo real de un anticipo
  const calcularSaldoRealAnticipo = (anticipoId) => {
    const anticipo = anticipos.find(a => a.id === anticipoId);
    if (!anticipo) return 0;

    const montoTotal = parseFloat(anticipo.monto_total_trabajo || 0);
    const montoAnticipo = parseFloat(anticipo.monto || 0);
    
    // Sumar todos los pagos asociados a este anticipo
    const totalPagado = pagos
      .filter(p => p.anticipo_id === anticipoId)
      .reduce((sum, pago) => sum + parseFloat(pago.monto || 0), 0);
    
    // Saldo = Total del trabajo - Anticipo inicial - Pagos realizados
    const saldo = montoTotal - montoAnticipo - totalPagado;
    
    return Math.max(0, saldo); // No permitir saldos negativos
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Si selecciona un anticipo, resetear el tipo de liquidación
    if (name === 'anticipo_id') {
      setTipoLiquidacion(null);
      setFormData({
        ...formData,
        anticipo_id: value,
        beneficiario: '',
        monto: '',
        concepto: ''
      });
    } else {
      // Para cualquier otro campo
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleLiquidacionCompleta = () => {
    if (!formData.anticipo_id) return;
    
    const anticipoSeleccionado = anticipos.find(a => a.id === parseInt(formData.anticipo_id));
    if (anticipoSeleccionado) {
      const saldoReal = calcularSaldoRealAnticipo(parseInt(formData.anticipo_id));
      
      setTipoLiquidacion('completa');
      setFormData({
        ...formData,
        beneficiario: anticipoSeleccionado.solicitante?.nombre_completo || '',
        monto: saldoReal > 0 ? saldoReal.toFixed(2) : '',
        concepto: `Liquidación completa de anticipo - ${anticipoSeleccionado.concepto}`
      });
    }
  };

  const handlePagoParcial = () => {
    if (!formData.anticipo_id) return;
    
    const anticipoSeleccionado = anticipos.find(a => a.id === parseInt(formData.anticipo_id));
    if (anticipoSeleccionado) {
      setTipoLiquidacion('parcial');
      setFormData({
        ...formData,
        beneficiario: anticipoSeleccionado.solicitante?.nombre_completo || '',
        monto: '', // Deja que el usuario ingrese el monto
        concepto: `Pago parcial / Segundo anticipo - ${anticipoSeleccionado.concepto}`
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validación adicional
    if (!formData.monto || parseFloat(formData.monto) <= 0) {
      alert('El monto debe ser mayor a 0');
      return;
    }

    if (!formData.concepto || formData.concepto.trim() === '') {
      alert('El concepto es requerido');
      return;
    }

    if (!formData.beneficiario || formData.beneficiario.trim() === '') {
      alert('El beneficiario es requerido');
      return;
    }

    try {
      const payload = {
        tipo_pago: formData.tipo_pago,
        beneficiario: formData.beneficiario.trim(),
        monto: parseFloat(formData.monto),
        fecha_pago: formData.fecha_pago,
        metodo_pago: formData.metodo_pago,
        referencia: formData.referencia || '',
        concepto: formData.concepto.trim(),
        estado: formData.estado,
        observaciones: formData.observaciones || '',
        contrato_id: formData.contrato_id ? parseInt(formData.contrato_id) : null,
        anticipo_id: formData.anticipo_id ? parseInt(formData.anticipo_id) : null,
      };

      console.log('Enviando payload:', payload); // Para debugging

      if (editingPago) {
        await pagoService.update(editingPago.id, payload);
        alert('Pago actualizado correctamente');
      } else {
        await pagoService.create(payload);

        // Actualizar el estado del anticipo según el tipo de liquidación
        let anticipoActualizado = false;
        if (payload.anticipo_id) {
          try {
            let nuevoEstado = null;
            
            if (tipoLiquidacion === 'completa') {
              // Liquidación completa -> marcar como "liquidado"
              nuevoEstado = 'liquidado';
            } else if (tipoLiquidacion === 'parcial') {
              // Pago parcial -> marcar como "abonado" o "en_proceso"
              nuevoEstado = 'abonado';
            }
            
            if (nuevoEstado) {
              await anticipoService.update(payload.anticipo_id, {
                estado: nuevoEstado
              });
              anticipoActualizado = true;
              console.log(`✅ Anticipo actualizado a estado: ${nuevoEstado}`);
            }
          } catch (anticipoError) {
            console.warn('⚠️ No se pudo actualizar automáticamente el anticipo:', anticipoError);
          }
        }

        // Mensaje de éxito apropiado
        if (payload.anticipo_id) {
          if (tipoLiquidacion === 'completa') {
            if (anticipoActualizado) {
              alert('✅ Pago de liquidación completa guardado.\n✅ Anticipo marcado como "Liquidado" exitosamente.');
            } else {
              alert('✅ Pago guardado correctamente.\n⚠️ Recuerda cambiar manualmente el estado del anticipo a "Liquidado".');
            }
          } else if (tipoLiquidacion === 'parcial') {
            if (anticipoActualizado) {
              alert('✅ Pago parcial guardado exitosamente.\n✅ Anticipo marcado como "Abonado" (aún tiene saldo pendiente).');
            } else {
              alert('✅ Pago parcial guardado correctamente.\n⚠️ Recuerda cambiar el estado del anticipo a "Abonado" en la sección de Anticipos.');
            }
          }
        } else {
          alert('✅ Pago guardado correctamente');
        }
      }

      loadData();
      closeModal();
    } catch (error) {
      console.error('Error completo:', error.response?.data || error);
      const errorMsg = error.response?.data?.message || 'Error al guardar el pago';
      const errors = error.response?.data?.errors;
      
      if (errors) {
        const errorDetails = Object.entries(errors)
          .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
          .join('\n');
        alert(`${errorMsg}\n\nDetalles:\n${errorDetails}`);
      } else {
        alert(errorMsg);
      }
    }
  };

  const handleEdit = (pago) => {
    setEditingPago(pago);
    
    const formatDate = (date) => {
      if (!date) return '';
      return date.split('T')[0];
    };
    
    setFormData({
      contrato_id: pago.contrato_id || '',
      anticipo_id: pago.anticipo_id || '',
      tipo_pago: pago.tipo_pago,
      beneficiario: pago.beneficiario,
      monto: pago.monto,
      fecha_pago: formatDate(pago.fecha_pago),
      metodo_pago: pago.metodo_pago,
      referencia: pago.referencia || '',
      concepto: pago.concepto,
      estado: pago.estado,
      observaciones: pago.observaciones || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Está seguro de eliminar este pago?')) {
      try {
        await pagoService.delete(id);
        loadData();
      } catch (error) {
        console.error('Error al eliminar pago:', error);
        alert('Error al eliminar el pago');
      }
    }
  };

  const openNewModal = () => {
    setEditingPago(null);
    setFormData({
      contrato_id: '',
      anticipo_id: '',
      tipo_pago: 'contrato',
      beneficiario: '',
      monto: '',
      fecha_pago: new Date().toISOString().split('T')[0],
      metodo_pago: 'transferencia',
      referencia: '',
      concepto: '',
      estado: 'completado',
      observaciones: ''
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingPago(null);
    setTipoLiquidacion(null);
  };

  const getEstadoBadge = (estado) => {
    const colors = {
      pendiente: 'bg-yellow-100 text-yellow-800',
      completado: 'bg-green-100 text-green-800',
      cancelado: 'bg-red-100 text-red-800'
    };
    const labels = {
      pendiente: 'Pendiente',
      completado: 'Completado',
      cancelado: 'Cancelado'
    };
    return { color: colors[estado] || 'bg-gray-100 text-gray-800', label: labels[estado] || estado };
  };

  const getTipoBadge = (tipo) => {
    const colors = {
      contrato: 'bg-blue-100 text-blue-800',
      proveedor: 'bg-purple-100 text-purple-800',
      servicio: 'bg-indigo-100 text-indigo-800',
      otro: 'bg-gray-100 text-gray-800'
    };
    const labels = {
      contrato: 'Contrato',
      proveedor: 'Proveedor',
      servicio: 'Servicio',
      otro: 'Otro'
    };
    return { color: colors[tipo] || 'bg-gray-100 text-gray-800', label: labels[tipo] || tipo };
  };

  const filteredPagos = pagos.filter(pago => 
    filterEstado === 'todos' || pago.estado === filterEstado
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
            <h1 className="text-2xl font-bold text-gray-900">Gestión de Pagos</h1>
          </div>
          <button
            onClick={openNewModal}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            + Registrar Pago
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
            <option value="completado">Completado</option>
            <option value="cancelado">Cancelado</option>
          </select>
        </div>

        {/* Tabla */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipo</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Beneficiario</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Concepto</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Monto</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Método</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredPagos.map((pago) => {
                const estadoBadge = getEstadoBadge(pago.estado);
                const tipoBadge = getTipoBadge(pago.tipo_pago);
                return (
                  <tr key={pago.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">{pago.fecha_pago}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${tipoBadge.color}`}>
                        {tipoBadge.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">{pago.beneficiario}</td>
                    <td className="px-6 py-4">{pago.concepto}</td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-green-600">
                      ${parseFloat(pago.monto).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap capitalize">{pago.metodo_pago}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${estadoBadge.color}`}>
                        {estadoBadge.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleEdit(pago)}
                        className="text-blue-600 hover:text-blue-800 mr-3"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(pago.id)}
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
          
          {filteredPagos.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No se encontraron pagos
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
                {editingPago ? 'Editar Pago' : 'Registrar Pago'}
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Tipo de Pago */}
                <div>
                  <label className="block text-sm font-medium mb-1">Tipo de Pago *</label>
                  <select
                    name="tipo_pago"
                    value={formData.tipo_pago}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  >
                    <option value="contrato">Pago de Contrato</option>
                    <option value="proveedor">Pago a Proveedor</option>
                    <option value="servicio">Pago de Servicio</option>
                    <option value="otro">Otro</option>
                  </select>
                </div>

                {/* Anticipo (para liquidar) */}
                <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                  <label className="block text-sm font-medium mb-1">
                    💰 ¿Este pago liquida un anticipo?
                  </label>
                  <select
                    name="anticipo_id"
                    value={formData.anticipo_id}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  >
                    <option value="">No, es un pago normal</option>
                    {anticipos
                      .filter(a => {
                        const saldoReal = calcularSaldoRealAnticipo(a.id);
                        return saldoReal > 0; // Solo mostrar anticipos con saldo real positivo
                      })
                      .map(anticipo => {
                        const saldoReal = calcularSaldoRealAnticipo(anticipo.id);
                        const totalPagado = pagos
                          .filter(p => p.anticipo_id === anticipo.id)
                          .reduce((sum, pago) => sum + parseFloat(pago.monto || 0), 0);
                        
                        return (
                          <option key={anticipo.id} value={anticipo.id}>
                            {anticipo.concepto} - Saldo: ${saldoReal.toLocaleString()}
                            {totalPagado > 0 ? ` (ya pagado: $${totalPagado.toLocaleString()})` : ''}
                          </option>
                        );
                      })}
                  </select>
                  
                  {formData.anticipo_id && !tipoLiquidacion && (() => {
                    const anticipoSeleccionado = anticipos.find(a => a.id === parseInt(formData.anticipo_id));
                    if (anticipoSeleccionado) {
                      const montoTotal = parseFloat(anticipoSeleccionado.monto_total_trabajo || 0);
                      const montoAnticipo = parseFloat(anticipoSeleccionado.monto || 0);
                      const saldoReal = calcularSaldoRealAnticipo(parseInt(formData.anticipo_id));
                      const totalPagado = pagos
                        .filter(p => p.anticipo_id === parseInt(formData.anticipo_id))
                        .reduce((sum, pago) => sum + parseFloat(pago.monto || 0), 0);
                      const numPagos = pagos.filter(p => p.anticipo_id === parseInt(formData.anticipo_id)).length;
                      
                      return (
                        <div className="mt-3 p-3 bg-white rounded border border-blue-300">
                          <p className="text-sm font-semibold text-blue-900 mb-2">
                            📋 Información del anticipo:
                          </p>
                          <div className="text-xs space-y-1 text-gray-700 mb-3">
                            <p><strong>Concepto:</strong> {anticipoSeleccionado.concepto}</p>
                            <p><strong>Beneficiario:</strong> {anticipoSeleccionado.solicitante?.nombre_completo || 'N/A'}</p>
                            <p><strong>Anticipo inicial entregado:</strong> ${montoAnticipo.toLocaleString()}</p>
                            <p><strong>Monto total del trabajo:</strong> ${montoTotal.toLocaleString()}</p>
                            {numPagos > 0 && (
                              <p className="text-blue-700"><strong>Pagos realizados ({numPagos}):</strong> ${totalPagado.toLocaleString()}</p>
                            )}
                            <p className="text-green-700 font-semibold text-sm pt-1 border-t">
                              <strong>💰 Saldo pendiente:</strong> ${saldoReal.toLocaleString()}
                            </p>
                          </div>
                          
                          <div className="border-t pt-3 mt-3">
                            <p className="text-xs font-medium text-gray-700 mb-2">¿Qué tipo de pago deseas registrar?</p>
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={handleLiquidacionCompleta}
                                className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 text-sm font-medium transition-colors"
                              >
                                ✅ Liquidación Completa
                                <span className="block text-xs font-normal mt-1">${saldoReal.toLocaleString()}</span>
                              </button>
                              <button
                                type="button"
                                onClick={handlePagoParcial}
                                className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 text-sm font-medium transition-colors"
                              >
                                💵 Pago Parcial
                                <span className="block text-xs font-normal mt-1">Tú decides el monto</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  })()}

                  {formData.anticipo_id && tipoLiquidacion && (() => {
                    const anticipoSeleccionado = anticipos.find(a => a.id === parseInt(formData.anticipo_id));
                    if (anticipoSeleccionado) {
                      const saldoReal = calcularSaldoRealAnticipo(parseInt(formData.anticipo_id));
                      
                      return (
                        <div className={`mt-3 p-3 rounded border ${
                          tipoLiquidacion === 'completa' 
                            ? 'bg-green-50 border-green-300' 
                            : 'bg-blue-50 border-blue-300'
                        }`}>
                          {tipoLiquidacion === 'completa' ? (
                            <>
                              <p className="text-sm font-semibold text-green-800 mb-1">
                                ✅ Liquidación Completa Seleccionada
                              </p>
                              <p className="text-xs text-green-700 mb-2">
                                Se pagará el saldo completo de <strong>${saldoReal.toLocaleString()}</strong>
                              </p>
                              <p className="text-xs text-green-700 font-medium bg-green-100 p-2 rounded">
                                ✓ Al guardar, el anticipo se marcará automáticamente como "Liquidado"
                              </p>
                            </>
                          ) : (
                            <>
                              <p className="text-sm font-semibold text-blue-800 mb-1">
                                💵 Pago Parcial / Segundo Anticipo
                              </p>
                              <p className="text-xs text-blue-700 mb-2">
                                Ingresa el monto que deseas pagar (saldo actual: ${saldoReal.toLocaleString()})
                              </p>
                              <p className="text-xs text-blue-700 font-medium bg-blue-100 p-2 rounded">
                                ℹ️ El anticipo se marcará como "Abonado" indicando que ya se hizo un pago pero aún hay saldo pendiente
                              </p>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setTipoLiquidacion(null);
                              setFormData({...formData, monto: '', concepto: ''});
                            }}
                            className="text-xs text-gray-600 hover:text-gray-800 underline mt-2"
                          >
                            ← Cambiar tipo de pago
                          </button>
                        </div>
                      );
                    }
                    return null;
                  })()}
                </div>

                {/* Contrato */}
                <div>
                  <label className="block text-sm font-medium mb-1">Contrato (Opcional)</label>
                  <select
                    name="contrato_id"
                    value={formData.contrato_id}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="">Sin contrato asociado</option>
                    {contratos.map(contrato => (
                      <option key={contrato.id} value={contrato.id}>
                        {contrato.numero_contrato} - {contrato.cliente?.nombre_comercial}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Beneficiario y Monto */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Beneficiario *</label>
                    <input
                      type="text"
                      name="beneficiario"
                      value={formData.beneficiario}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="Nombre de quien recibe el pago"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Monto *</label>
                    <input
                      type="number"
                      name="monto"
                      value={formData.monto}
                      onChange={handleInputChange}
                      step="0.01"
                      min="0"
                      readOnly={tipoLiquidacion === 'completa'}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none ${
                        tipoLiquidacion === 'completa' 
                          ? 'bg-green-50 border-green-300 cursor-not-allowed' 
                          : ''
                      }`}
                      required
                    />
                    {tipoLiquidacion === 'completa' && (
                      <p className="text-xs text-green-700 mt-1">🔒 Monto bloqueado (liquidación completa)</p>
                    )}
                  </div>
                </div>

                {/* Fecha y Método */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Fecha de Pago *</label>
                    <input
                      type="date"
                      name="fecha_pago"
                      value={formData.fecha_pago}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Método de Pago *</label>
                    <select
                      name="metodo_pago"
                      value={formData.metodo_pago}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      required
                    >
                      <option value="efectivo">Efectivo</option>
                      <option value="transferencia">Transferencia</option>
                      <option value="cheque">Cheque</option>
                      <option value="tarjeta">Tarjeta</option>
                    </select>
                  </div>
                </div>

                {/* Referencia */}
                <div>
                  <label className="block text-sm font-medium mb-1">Referencia / Folio</label>
                  <input
                    type="text"
                    name="referencia"
                    value={formData.referencia}
                    onChange={handleInputChange}
                    placeholder="Ej: #12345, Transferencia SPEI, etc."
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                {/* Concepto */}
                <div>
                  <label className="block text-sm font-medium mb-1">Concepto *</label>
                  <textarea
                    name="concepto"
                    value={formData.concepto}
                    onChange={handleInputChange}
                    rows="2"
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  />
                </div>

                {/* Estado y Observaciones */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Estado</label>
                    <select
                      name="estado"
                      value={formData.estado}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                      <option value="pendiente">Pendiente</option>
                      <option value="completado">Completado</option>
                      <option value="cancelado">Cancelado</option>
                    </select>
                  </div>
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
                    {editingPago ? 'Actualizar' : 'Guardar Pago'}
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

export default Pagos;