import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import empleadoService from '../services/empleadoService';
import showToast from '../utils/toast';

const Empleados = () => {
  const [empleados, setEmpleados] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingEmpleado, setEditingEmpleado] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRol, setFilterRol] = useState('todos');
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nombre_completo: '',
    email: '',
    password: '',
    password_confirmation: '',
    telefono: '',
    rol_id: '',
    activo: true
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [empleadosData, rolesData] = await Promise.all([
        empleadoService.getAll(),
        empleadoService.getRoles()
      ]);
      setEmpleados(empleadosData);
      setRoles(rolesData);
    } catch (error) {
      showToast.error('Error al cargar empleados');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validar contraseña si es nuevo empleado
    if (!editingEmpleado && formData.password !== formData.password_confirmation) {
      showToast.error('Las contraseñas no coinciden');
      return;
    }

    try {
      const dataToSend = { ...formData };
      
      // Si es edición y no se cambió la contraseña, remover campos de password
      if (editingEmpleado && !formData.password) {
        delete dataToSend.password;
        delete dataToSend.password_confirmation;
      }

      if (editingEmpleado) {
        await empleadoService.update(editingEmpleado.id, dataToSend);
        showToast.success('¡Empleado actualizado exitosamente!');
      } else {
        await empleadoService.create(dataToSend);
        showToast.success('¡Empleado creado exitosamente!');
      }
      
      fetchData();
      closeModal();
    } catch (error) {
      showToast.error(error.response?.data?.message || 'Error al guardar empleado');
    }
  };

  const handleEdit = (empleado) => {
    setEditingEmpleado(empleado);
    setFormData({
      nombre_completo: empleado.nombre_completo,
      email: empleado.email,
      password: '',
      password_confirmation: '',
      telefono: empleado.telefono || '',
      rol_id: empleado.rol_id,
      activo: empleado.activo
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de desactivar este empleado?')) {
      try {
        await empleadoService.delete(id);
        showToast.success('Empleado desactivado exitosamente');
        fetchData();
      } catch (error) {
        showToast.error('Error al desactivar empleado');
      }
    }
  };

  const openNewModal = () => {
    setEditingEmpleado(null);
    setFormData({
      nombre_completo: '',
      email: '',
      password: '',
      password_confirmation: '',
      telefono: '',
      rol_id: '',
      activo: true
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingEmpleado(null);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const filteredEmpleados = empleados.filter(empleado => {
    const matchSearch = 
      (empleado.nombre_completo || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (empleado.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (empleado.telefono || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchRol = filterRol === 'todos' || empleado.rol_id === parseInt(filterRol);
    
    return matchSearch && matchRol;
  });

  // Agrupar empleados por rol para vista de cards
  const empleadosPorRol = roles.reduce((acc, rol) => {
    acc[rol.nombre] = filteredEmpleados.filter(e => e.rol_id === rol.id);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando empleados...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-blue-600 hover:text-blue-800 mb-4 flex items-center"
          >
            ← Volver al Dashboard
          </button>
          <h1 className="text-3xl font-bold text-gray-800">Gestión de Empleados</h1>
          <p className="text-gray-600 mt-1">Administra el personal disponible para coberturas</p>
        </div>

        {/* Barra de acciones */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex-1 w-full md:w-auto flex gap-2">
              <input
                type="text"
                placeholder="Buscar por nombre, email o teléfono..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <select
                value={filterRol}
                onChange={(e) => setFilterRol(e.target.value)}
                className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="todos">Todos los roles</option>
                {roles.map(rol => (
                  <option key={rol.id} value={rol.id}>{rol.nombre}</option>
                ))}
              </select>
            </div>
            
            <button
              onClick={openNewModal}
              className="w-full md:w-auto bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              + Nuevo Empleado
            </button>
          </div>
          
          <div className="mt-2 text-sm text-gray-600">
            Mostrando {filteredEmpleados.length} de {empleados.length} empleados
          </div>
        </div>

        {/* Vista por roles (Cards) */}
        <div className="space-y-6 mb-6">
          {roles.map(rol => {
            const empleadosRol = empleadosPorRol[rol.nombre] || [];
            if (empleadosRol.length === 0) return null;
            
            return (
              <div key={rol.id} className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">
                  {rol.nombre} ({empleadosRol.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {empleadosRol.map(empleado => (
                    <div 
                      key={empleado.id} 
                      className={`border rounded-lg p-4 ${
                        empleado.activo ? 'bg-white' : 'bg-gray-50 opacity-60'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{empleado.nombre_completo}</h3>
                          <p className="text-sm text-gray-600">{empleado.email}</p>
                          {empleado.telefono && (
                            <p className="text-sm text-gray-600">📞 {empleado.telefono}</p>
                          )}
                        </div>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          empleado.activo 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {empleado.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </div>
                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={() => handleEdit(empleado)}
                          className="flex-1 text-sm bg-blue-50 text-blue-600 px-3 py-1 rounded hover:bg-blue-100"
                        >
                          Editar
                        </button>
                        {empleado.activo && (
                          <button
                            onClick={() => handleDelete(empleado.id)}
                            className="flex-1 text-sm bg-red-50 text-red-600 px-3 py-1 rounded hover:bg-red-100"
                          >
                            Desactivar
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Tabla completa */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="px-6 py-3 bg-gray-50 border-b">
            <h2 className="text-lg font-semibold text-gray-800">Lista Completa</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nombre
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Teléfono
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rol
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredEmpleados.map((empleado) => (
                  <tr key={empleado.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{empleado.nombre_completo}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">{empleado.email}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">{empleado.telefono || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{empleado.rol?.nombre}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        empleado.activo 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {empleado.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleEdit(empleado)}
                        className="text-blue-600 hover:text-blue-900 mr-4"
                      >
                        Editar
                      </button>
                      {empleado.activo && (
                        <button
                          onClick={() => handleDelete(empleado.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Desactivar
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <h2 className="text-2xl font-bold mb-6">
                  {editingEmpleado ? 'Editar Empleado' : 'Nuevo Empleado'}
                </h2>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Nombre Completo *</label>
                    <input
                      type="text"
                      name="nombre_completo"
                      value={formData.nombre_completo}
                      onChange={handleChange}
                      required
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Email *</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">Teléfono</label>
                      <input
                        type="text"
                        name="telefono"
                        value={formData.telefono}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Rol *</label>
                    <select
                      name="rol_id"
                      value={formData.rol_id}
                      onChange={handleChange}
                      required
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Seleccione un rol</option>
                      {roles.map(rol => (
                        <option key={rol.id} value={rol.id}>{rol.nombre}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        {editingEmpleado ? 'Nueva Contraseña (dejar vacío para no cambiar)' : 'Contraseña *'}
                      </label>
                      <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        required={!editingEmpleado}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">
                        {editingEmpleado ? 'Confirmar Nueva Contraseña' : 'Confirmar Contraseña *'}
                      </label>
                      <input
                        type="password"
                        name="password_confirmation"
                        value={formData.password_confirmation}
                        onChange={handleChange}
                        required={!editingEmpleado}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="activo"
                        checked={formData.activo}
                        onChange={handleChange}
                        className="mr-2"
                      />
                      <span className="text-sm font-medium">Empleado Activo</span>
                    </label>
                  </div>

                  <div className="flex justify-end gap-4 mt-6">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      {editingEmpleado ? 'Actualizar' : 'Crear'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Empleados;