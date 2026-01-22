import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import coberturaService from '../services/coberturaService';
import contratoService from '../services/contratoService';
import usuarioService from '../services/usuarioService';
import equipoService from '../services/equipoService';
import showToast from '../utils/toast';

const Coberturas = () => {
  const [coberturas, setCoberturas] = useState([]);
  const [contratos, setContratos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [equipos, setEquipos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEstado, setFilterEstado] = useState('todos');
  const [showModal, setShowModal] = useState(false);
  const [editingCobertura, setEditingCobertura] = useState(null);
  const [formData, setFormData] = useState({
    contrato_id: '',
    nombre_evento: '',
    descripcion: '',
    fecha_evento: '',
    hora_inicio: '',
    hora_fin: '',
    ubicacion: '',
    estado: 'programada',
    observaciones: '',
    personal: [],
    equipos: []
  });

  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [coberturasData, contratosData, usuariosData, equiposData] = await Promise.all([
        coberturaService.getAll(),
        contratoService.getAll(),
        usuarioService.getAll(),
        equipoService.getDisponibles()
      ]);
      setCoberturas(coberturasData);
      setContratos(contratosData.filter(c => c.estado === 'activo'));
      setUsuarios(usuariosData.filter(u => u.activo)); // Solo usuarios activos
      setEquipos(equiposData);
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

  const handleAddPersonal = () => {
    setFormData({
      ...formData,
      personal: [...formData.personal, { usuario_id: '', rol_en_cobertura: '' }]
    });
  };

  const handleRemovePersonal = (index) => {
    const newPersonal = formData.personal.filter((_, i) => i !== index);
    setFormData({ ...formData, personal: newPersonal });
  };

  const handlePersonalChange = (index, field, value) => {
    const newPersonal = [...formData.personal];
    newPersonal[index][field] = value;
    setFormData({ ...formData, personal: newPersonal });
  };

  const handleAddEquipo = () => {
    setFormData({
      ...formData,
      equipos: [...formData.equipos, { equipo_id: '', estado_entrega: 'bueno' }]
    });
  };

  const handleRemoveEquipo = (index) => {
    const newEquipos = formData.equipos.filter((_, i) => i !== index);
    setFormData({ ...formData, equipos: newEquipos });
  };

  const handleEquipoChange = (index, field, value) => {
    const newEquipos = [...formData.equipos];
    newEquipos[index][field] = value;
    setFormData({ ...formData, equipos: newEquipos });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingCobertura) {
        await coberturaService.update(editingCobertura.id, formData);
        showToast.success('¡Cobertura actualizada exitosamente!');
      } else {
        await coberturaService.create(formData);
        showToast.success('¡Cobertura creada exitosamente!');
      }
      loadData();
      closeModal();
    } catch (error) {
      console.error('Error al guardar cobertura:', error);
      showToast.error(error.response?.data?.message || 'Error al guardar la cobertura');
    }
  };

  const handleEdit = (cobertura) => {
    setEditingCobertura(cobertura);
    
    const formatDate = (date) => {
      if (!date) return '';
      return date.split('T')[0];
    };

    const formatTime = (time) => {
      if (!time) return '';
      if (time.includes('T')) {
        return time.split('T')[1].substring(0, 5);
      }
      return time.substring(0, 5);
    };
    
    setFormData({
      contrato_id: cobertura.contrato_id || '',
      nombre_evento: cobertura.nombre_evento,
      descripcion: cobertura.descripcion || '',
      fecha_evento: formatDate(cobertura.fecha_evento),
      hora_inicio: formatTime(cobertura.hora_inicio),
      hora_fin: formatTime(cobertura.hora_fin),
      ubicacion: cobertura.ubicacion || '',
      estado: cobertura.estado,
      observaciones: cobertura.observaciones || '',
      personal: [],
      equipos: []
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Está seguro de cancelar esta cobertura?')) {
      try {
        await coberturaService.delete(id);
        showToast.success('Cobertura cancelada exitosamente');
        loadData();
      } catch (error) {
        console.error('Error al cancelar cobertura:', error);
        showToast.error('Error al cancelar la cobertura');
      }
    }
  };

  const openNewModal = () => {
    setEditingCobertura(null);
    setFormData({
      contrato_id: '',
      nombre_evento: '',
      descripcion: '',
      fecha_evento: '',
      hora_inicio: '',
      hora_fin: '',
      ubicacion: '',
      estado: 'programada',
      observaciones: '',
      personal: [],
      equipos: []
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingCobertura(null);
  };

  const getEstadoBadge = (estado) => {
    const colors = {
      programada: 'bg-blue-100 text-blue-800',
      en_proceso: 'bg-yellow-100 text-yellow-800',
      completada: 'bg-green-100 text-green-800',
      cancelada: 'bg-red-100 text-red-800'
    };
    const labels = {
      programada: 'Programada',
      en_proceso: 'En Proceso',
      completada: 'Completada',
      cancelada: 'Cancelada'
    };
    return { color: colors[estado] || 'bg-gray-100 text-gray-800', label: labels[estado] || estado };
  };

  const filteredCoberturas = coberturas.filter(cobertura => {
    const matchSearch = 
      cobertura.nombre_evento.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (cobertura.ubicacion && cobertura.ubicacion.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchEstado = filterEstado === 'todos' || cobertura.estado === filterEstado;
    
    return matchSearch && matchEstado;
  });

  // Función para calcular duración del evento (maneja eventos que cruzan medianoche)
  const calcularDuracion = (horaInicio, horaFin) => {
    if (!horaInicio || !horaFin) return '';
    
    const [hInicio, mInicio] = horaInicio.split(':').map(Number);
    const [hFin, mFin] = horaFin.split(':').map(Number);
    
    let minutosInicio = hInicio * 60 + mInicio;
    let minutosFin = hFin * 60 + mFin;
    
    // Si la hora de fin es menor, el evento cruza medianoche
    if (minutosFin < minutosInicio) {
      minutosFin += 24 * 60; // Agregar 24 horas
    }
    
    const duracionMinutos = minutosFin - minutosInicio;
    const horas = Math.floor(duracionMinutos / 60);
    const minutos = duracionMinutos % 60;
    
    if (horas === 0) return `${minutos}min`;
    if (minutos === 0) return `${horas}h`;
    return `${horas}h ${minutos}min`;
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
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <button
              onClick={() => navigate('/dashboard')}
              className="text-blue-600 hover:text-blue-800 mb-2"
            >
              ← Volver al Dashboard
            </button>
            <h1 className="text-2xl font-bold text-gray-900">Gestión de Coberturas</h1>
          </div>
          <button
            onClick={openNewModal}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            + Nueva Cobertura
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Filtros */}
        <div className="mb-4 flex gap-4">
          <input
            type="text"
            placeholder="Buscar por nombre o ubicación..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <select
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value)}
            className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="todos">Todos los estados</option>
            <option value="programada">Programada</option>
            <option value="en_proceso">En Proceso</option>
            <option value="completada">Completada</option>
            <option value="cancelada">Cancelada</option>
          </select>
        </div>

        {/* Tabla */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="bg-gray-50 px-4 py-2 text-sm text-gray-600 border-b">
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
              </svg>
              Desliza horizontalmente para ver más columnas
            </span>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Evento</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Fecha</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Horario</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Duración</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Ubicación</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Contrato</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Estado</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap sticky right-0 bg-gray-50 shadow-[-4px_0_6px_-1px_rgba(0,0,0,0.1)]">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredCoberturas.map((cobertura) => {
                  const estadoBadge = getEstadoBadge(cobertura.estado);
                  const duracion = calcularDuracion(cobertura.hora_inicio, cobertura.hora_fin);
                  
                  return (
                    <tr key={cobertura.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap font-medium">{cobertura.nombre_evento}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{cobertura.fecha_evento}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {cobertura.hora_inicio ? (
                          <div>
                            <div>{cobertura.hora_inicio.substring(0,5)} - {cobertura.hora_fin?.substring(0,5) || ''}</div>
                            {cobertura.hora_inicio && cobertura.hora_fin && cobertura.hora_fin.substring(0,5) < cobertura.hora_inicio.substring(0,5) && (
                              <span className="text-xs text-orange-600">⚠️ Cruza medianoche</span>
                            )}
                          </div>
                        ) : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {duracion || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">{cobertura.ubicacion || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {cobertura.contrato?.numero_contrato || 'Sin contrato'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs rounded-full ${estadoBadge.color}`}>
                          {estadoBadge.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap sticky right-0 bg-white shadow-[-4px_0_6px_-1px_rgba(0,0,0,0.1)]">
                        <button
                          onClick={() => handleEdit(cobertura)}
                          className="text-blue-600 hover:text-blue-800 mr-3"
                        >
                          Editar
                        </button>
                        {cobertura.estado !== 'cancelada' && (
                          <button
                            onClick={() => handleDelete(cobertura.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            Cancelar
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          
          {filteredCoberturas.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No se encontraron coberturas
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-lg max-w-4xl w-full my-8">
            <div className="p-6 max-h-[80vh] overflow-y-auto">
              <h2 className="text-2xl font-bold mb-4">
                {editingCobertura ? 'Editar Cobertura' : 'Nueva Cobertura'}
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Información Básica */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-700">Información Básica</h3>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1">Nombre del Evento *</label>
                    <input
                      type="text"
                      name="nombre_evento"
                      value={formData.nombre_evento}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      required
                    />
                  </div>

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

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Fecha *</label>
                      <input
                        type="date"
                        name="fecha_evento"
                        value={formData.fecha_evento}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Hora Inicio</label>
                      <input
                        type="time"
                        name="hora_inicio"
                        value={formData.hora_inicio}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Hora Fin</label>
                      <input
                        type="time"
                        name="hora_fin"
                        value={formData.hora_fin}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      {formData.hora_inicio && formData.hora_fin && formData.hora_fin < formData.hora_inicio && (
                        <p className="text-xs text-orange-600 mt-1">
                          ⚠️ El evento cruzará la medianoche (termina al día siguiente)
                        </p>
                      )}
                      {formData.hora_inicio && formData.hora_fin && (
                        <p className="text-xs text-gray-500 mt-1">
                          Duración: {calcularDuracion(formData.hora_inicio, formData.hora_fin)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Ubicación</label>
                      <input
                        type="text"
                        name="ubicacion"
                        value={formData.ubicacion}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Estado</label>
                      <select
                        name="estado"
                        value={formData.estado}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      >
                        <option value="programada">Programada</option>
                        <option value="en_proceso">En Proceso</option>
                        <option value="completada">Completada</option>
                        <option value="cancelada">Cancelada</option>
                      </select>
                    </div>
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
                </div>

                {/* Asignación de Personal */}
                {!editingCobertura && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-semibold text-gray-700">Personal Asignado</h3>
                      <button
                        type="button"
                        onClick={handleAddPersonal}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        + Agregar Personal
                      </button>
                    </div>
                    
                    {formData.personal.length === 0 && (
                      <p className="text-sm text-gray-500 italic">No hay personal asignado. Haz clic en "Agregar Personal" para asignar.</p>
                    )}
                    
                    {formData.personal.map((persona, index) => (
                      <div key={index} className="flex gap-2">
                        <select
                          value={persona.usuario_id}
                          onChange={(e) => handlePersonalChange(index, 'usuario_id', e.target.value)}
                          className="flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                          required
                        >
                          <option value="">Seleccione un empleado</option>
                          {usuarios.map(usuario => (
                            <option key={usuario.id} value={usuario.id}>
                              {usuario.nombre_completo} - {usuario.rol?.nombre}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          placeholder="Rol (ej: Camarógrafo, Editor)"
                          value={persona.rol_en_cobertura}
                          onChange={(e) => handlePersonalChange(index, 'rol_en_cobertura', e.target.value)}
                          className="flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => handleRemovePersonal(index)}
                          className="px-3 py-2 text-red-600 hover:text-red-800 font-medium"
                        >
                          Eliminar
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Asignación de Equipos */}
                {!editingCobertura && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-semibold text-gray-700">Equipos Asignados</h3>
                      <button
                        type="button"
                        onClick={handleAddEquipo}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        + Agregar Equipo
                      </button>
                    </div>
                    
                    {formData.equipos.length === 0 && (
                      <p className="text-sm text-gray-500 italic">No hay equipos asignados. Haz clic en "Agregar Equipo" para asignar.</p>
                    )}
                    
                    {formData.equipos.map((equipo, index) => (
                      <div key={index} className="flex gap-2">
                        <select
                          value={equipo.equipo_id}
                          onChange={(e) => handleEquipoChange(index, 'equipo_id', e.target.value)}
                          className="flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                          required
                        >
                          <option value="">Seleccione un equipo</option>
                          {equipos.map(eq => (
                            <option key={eq.id} value={eq.id}>
                              {eq.nombre} - {eq.categoria?.nombre} ({eq.numero_serie})
                            </option>
                          ))}
                        </select>
                        <select
                          value={equipo.estado_entrega}
                          onChange={(e) => handleEquipoChange(index, 'estado_entrega', e.target.value)}
                          className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                          <option value="bueno">Bueno</option>
                          <option value="regular">Regular</option>
                          <option value="dañado">Dañado</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleRemoveEquipo(index)}
                          className="px-3 py-2 text-red-600 hover:text-red-800 font-medium"
                        >
                          Eliminar
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium mb-1">Observaciones</label>
                  <textarea
                    name="observaciones"
                    value={formData.observaciones}
                    onChange={handleInputChange}
                    rows="2"
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Notas adicionales sobre la cobertura..."
                  />
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                  >
                    {editingCobertura ? 'Actualizar' : 'Guardar'}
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

export default Coberturas;