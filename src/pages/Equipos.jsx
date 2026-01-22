import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import equipoService from '../services/equipoService';
import categoriaEquipoService from '../services/categoriaEquipoService';

const Equipos = () => {
  const [equipos, setEquipos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEstado, setFilterEstado] = useState('todos');
  const [showModal, setShowModal] = useState(false);
  const [editingEquipo, setEditingEquipo] = useState(null);
  const [formData, setFormData] = useState({
    categoria_id: '',
    nombre: '',
    numero_serie: '',
    marca: '',
    modelo: '',
    estado: 'disponible',
    fecha_adquisicion: '',
    costo_adquisicion: '',
    observaciones: ''
  });

  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [equiposData, categoriasData] = await Promise.all([
        equipoService.getAll(),
        categoriaEquipoService.getAll()
      ]);
      setEquipos(equiposData.filter(e => e.activo));
      setCategorias(categoriasData);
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
      if (editingEquipo) {
        await equipoService.update(editingEquipo.id, formData);
      } else {
        await equipoService.create(formData);
      }
      loadData();
      closeModal();
    } catch (error) {
      console.error('Error al guardar equipo:', error);
      alert(error.response?.data?.message || 'Error al guardar el equipo');
    }
  };

  const handleEdit = (equipo) => {
    setEditingEquipo(equipo);
    
    const formatDate = (date) => {
      if (!date) return '';
      return date.split('T')[0];
    };
    
    setFormData({
      categoria_id: equipo.categoria_id,
      nombre: equipo.nombre,
      numero_serie: equipo.numero_serie || '',
      marca: equipo.marca || '',
      modelo: equipo.modelo || '',
      estado: equipo.estado,
      fecha_adquisicion: formatDate(equipo.fecha_adquisicion),
      costo_adquisicion: equipo.costo_adquisicion || '',
      observaciones: equipo.observaciones || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Está seguro de eliminar este equipo?')) {
      try {
        await equipoService.delete(id);
        loadData();
      } catch (error) {
        console.error('Error al eliminar equipo:', error);
        alert('Error al eliminar el equipo');
      }
    }
  };

  const openNewModal = () => {
    setEditingEquipo(null);
    setFormData({
      categoria_id: '',
      nombre: '',
      numero_serie: '',
      marca: '',
      modelo: '',
      estado: 'disponible',
      fecha_adquisicion: '',
      costo_adquisicion: '',
      observaciones: ''
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingEquipo(null);
  };

  const getEstadoBadge = (estado) => {
    const colors = {
      disponible: 'bg-green-100 text-green-800',
      en_uso: 'bg-blue-100 text-blue-800',
      mantenimiento: 'bg-yellow-100 text-yellow-800',
      dañado: 'bg-red-100 text-red-800'
    };
    const labels = {
      disponible: 'Disponible',
      en_uso: 'En Uso',
      mantenimiento: 'Mantenimiento',
      dañado: 'Dañado'
    };
    return { color: colors[estado] || 'bg-gray-100 text-gray-800', label: labels[estado] || estado };
  };

  const filteredEquipos = equipos.filter(equipo => {
    const matchSearch = 
      equipo.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (equipo.numero_serie && equipo.numero_serie.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (equipo.marca && equipo.marca.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (equipo.categoria?.nombre && equipo.categoria.nombre.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchEstado = filterEstado === 'todos' || equipo.estado === filterEstado;
    
    return matchSearch && matchEstado;
  });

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
            <h1 className="text-2xl font-bold text-gray-900">Gestión de Equipos</h1>
          </div>
          <button
            onClick={openNewModal}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            + Nuevo Equipo
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Filtros */}
        <div className="mb-4 flex gap-4">
          <input
            type="text"
            placeholder="Buscar por nombre, serie, marca o categoría..."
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
            <option value="disponible">Disponible</option>
            <option value="en_uso">En Uso</option>
            <option value="mantenimiento">Mantenimiento</option>
            <option value="dañado">Dañado</option>
          </select>
        </div>

        {/* Tabla */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Categoría</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">N° Serie</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Marca/Modelo</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredEquipos.map((equipo) => {
                const estadoBadge = getEstadoBadge(equipo.estado);
                return (
                  <tr key={equipo.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap font-medium">{equipo.nombre}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{equipo.categoria?.nombre || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{equipo.numero_serie || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {equipo.marca && equipo.modelo ? `${equipo.marca} ${equipo.modelo}` : equipo.marca || equipo.modelo || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${estadoBadge.color}`}>
                        {estadoBadge.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleEdit(equipo)}
                        className="text-blue-600 hover:text-blue-800 mr-3"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(equipo.id)}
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
          
          {filteredEquipos.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No se encontraron equipos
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
                {editingEquipo ? 'Editar Equipo' : 'Nuevo Equipo'}
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Categoría *</label>
                  <select
                    name="categoria_id"
                    value={formData.categoria_id}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  >
                    <option value="">Seleccione una categoría</option>
                    {categorias.map(categoria => (
                      <option key={categoria.id} value={categoria.id}>
                        {categoria.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Nombre del Equipo *</label>
                  <input
                    type="text"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Número de Serie</label>
                    <input
                      type="text"
                      name="numero_serie"
                      value={formData.numero_serie}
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
                      <option value="disponible">Disponible</option>
                      <option value="en_uso">En Uso</option>
                      <option value="mantenimiento">Mantenimiento</option>
                      <option value="dañado">Dañado</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Marca</label>
                    <input
                      type="text"
                      name="marca"
                      value={formData.marca}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Modelo</label>
                    <input
                      type="text"
                      name="modelo"
                      value={formData.modelo}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Fecha de Adquisición</label>
                    <input
                      type="date"
                      name="fecha_adquisicion"
                      value={formData.fecha_adquisicion}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Costo de Adquisición</label>
                    <input
                      type="number"
                      name="costo_adquisicion"
                      value={formData.costo_adquisicion}
                      onChange={handleInputChange}
                      step="0.01"
                      min="0"
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Observaciones</label>
                  <textarea
                    name="observaciones"
                    value={formData.observaciones}
                    onChange={handleInputChange}
                    rows="3"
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
                    {editingEquipo ? 'Actualizar' : 'Guardar'}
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

export default Equipos;