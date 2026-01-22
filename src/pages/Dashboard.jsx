import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import coberturaService from '../services/coberturaService';
import finanzasService from '../services/finanzasService';
import equipoService from '../services/equipoService';
import gastoService from '../services/gastoService';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    coberturas: { total: 0, mes: 0, proximas: [] },
    finanzas: { anticipos: 0, pagos: 0, gastos: 0 },
    equipos: { total: 0, disponibles: 0, enUso: 0 },
    loading: true
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [coberturas, anticipos, pagos, viaticos, gastos, equipos] = await Promise.all([
        coberturaService.getAll(),
        finanzasService.getAnticipos(),
        finanzasService.getPagos(),
        finanzasService.getViaticos(),
        gastoService.getAll(),
        equipoService.getAll()
      ]);

      const now = new Date();
      const inicioMes = new Date(now.getFullYear(), now.getMonth(), 1);
      const coberturasMes = coberturas.filter(c => new Date(c.fecha_evento) >= inicioMes);
      
      const proximaSemana = new Date();
      proximaSemana.setDate(proximaSemana.getDate() + 7);
      const proximasCoberturas = coberturas
        .filter(c => {
          const fecha = new Date(c.fecha_evento);
          return fecha >= now && fecha <= proximaSemana && c.estado !== 'cancelada';
        })
        .sort((a, b) => new Date(a.fecha_evento) - new Date(b.fecha_evento))
        .slice(0, 5);

      const totalAnticiposPendientes = anticipos.filter(a => a.estado === 'pendiente').length;
      const totalPagos = pagos.reduce((sum, p) => sum + parseFloat(p.monto), 0);
      const totalGastos = gastos.reduce((sum, g) => sum + parseFloat(g.monto), 0);

      const equiposDisponibles = equipos.filter(e => e.estado === 'disponible' && e.activo).length;
      const equiposEnUso = equipos.filter(e => e.estado === 'en_uso').length;

      setStats({
        coberturas: {
          total: coberturas.length,
          mes: coberturasMes.length,
          proximas: proximasCoberturas
        },
        finanzas: {
          anticipos: totalAnticiposPendientes,
          pagos: totalPagos,
          gastos: totalGastos
        },
        equipos: {
          total: equipos.filter(e => e.activo).length,
          disponibles: equiposDisponibles,
          enUso: equiposEnUso
        },
        loading: false
      });
    } catch (error) {
      console.error('Error al cargar datos del dashboard:', error);
      setStats(prev => ({ ...prev, loading: false }));
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const modules = [
    { name: 'Clientes', icon: '👥', color: 'from-blue-500 to-blue-600', path: '/clientes' },
    { name: 'Contratos', icon: '📄', color: 'from-green-500 to-green-600', path: '/contratos' },
    { name: 'Equipos', icon: '📹', color: 'from-purple-500 to-purple-600', path: '/equipos' },
    { name: 'Coberturas', icon: '📺', color: 'from-orange-500 to-orange-600', path: '/coberturas' },
      { name: 'Empleados', icon: '👷', color: 'from-orange-500', path: '/empleados' },
    { name: 'Finanzas', icon: '💰', color: 'from-yellow-500 to-yellow-600', path: '/finanzas' },
    { name: 'Gastos', icon: '💵', color: 'from-pink-500 to-pink-600', path: '/gastos' },
    { name: 'Reportes', icon: '📊', color: 'from-indigo-500 to-indigo-600', path: '/reportes' },
  ];

  if (stats.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-blue-200 border-t-blue-600 mx-auto"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-3xl">📺</span>
            </div>
          </div>
          <p className="mt-6 text-gray-700 font-medium text-lg">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header Mejorado con Logo */}
      <header className="bg-gradient-to-r from-blue-600 via-blue-700 to-purple-700 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex justify-between items-center">
            {/* Logo y Título */}
            <div className="flex items-center gap-4">
              <div className="bg-white rounded-xl p-2 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                <img 
                  src="Public/UMANTV.png" 
                  alt="Umán TV Logo" 
                  className="h-14 w-14 object-contain"
                />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white tracking-tight">Umán TV</h1>
                <p className="text-blue-100 text-sm font-medium">Sistema de Gestión Administrativa</p>
              </div>
            </div>
            
            {/* User Info y Logout */}
            <div className="flex items-center gap-4">
              <div className="hidden md:block text-right bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2 border border-white/20">
                <p className="text-white font-semibold">{user?.nombre_completo}</p>
                <p className="text-blue-100 text-sm">{user?.rol?.nombre}</p>
              </div>
              <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 text-white px-5 py-2.5 rounded-lg font-medium shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center gap-2"
              >
                <span>🚪</span>
                <span className="hidden sm:inline">Cerrar Sesión</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section Mejorado */}
        <div className="mb-8 bg-white rounded-2xl shadow-xl p-8 border-l-4 border-blue-500">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-4 rounded-full">
              <span className="text-4xl">👋</span>
            </div>
            <div>
              <h3 className="text-3xl font-bold text-gray-800">
                ¡Bienvenido, {user?.nombre_completo}!
              </h3>
              <p className="text-gray-600 mt-1 text-lg">
                Aquí tienes un resumen completo de la actividad del sistema
              </p>
            </div>
          </div>
        </div>

        {/* Estadísticas Principales Mejoradas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Coberturas */}
          <div className="bg-gradient-to-br from-orange-500 to-red-600 text-white p-6 rounded-2xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-orange-100 text-sm font-medium uppercase tracking-wide">Coberturas del Mes</p>
                <p className="text-5xl font-bold mt-3">{stats.coberturas.mes}</p>
                <p className="text-orange-100 text-sm mt-2">Total: {stats.coberturas.total} coberturas</p>
              </div>
              <div className="bg-white/20 p-3 rounded-xl backdrop-blur-sm">
                <span className="text-4xl">📺</span>
              </div>
            </div>
            <div className="bg-white/20 h-1 rounded-full mt-4">
              <div className="bg-white h-1 rounded-full" style={{width: '75%'}}></div>
            </div>
          </div>

          {/* Anticipos */}
          <div className="bg-gradient-to-br from-yellow-500 to-orange-600 text-white p-6 rounded-2xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-yellow-100 text-sm font-medium uppercase tracking-wide">Anticipos Pendientes</p>
                <p className="text-5xl font-bold mt-3">{stats.finanzas.anticipos}</p>
                <p className="text-yellow-100 text-sm mt-2">Por autorizar</p>
              </div>
              <div className="bg-white/20 p-3 rounded-xl backdrop-blur-sm">
                <span className="text-4xl">⏳</span>
              </div>
            </div>
            <div className="bg-white/20 h-1 rounded-full mt-4">
              <div className="bg-white h-1 rounded-full" style={{width: '60%'}}></div>
            </div>
          </div>

          {/* Equipos */}
          <div className="bg-gradient-to-br from-purple-500 to-indigo-600 text-white p-6 rounded-2xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-purple-100 text-sm font-medium uppercase tracking-wide">Equipos Disponibles</p>
                <p className="text-5xl font-bold mt-3">{stats.equipos.disponibles}</p>
                <p className="text-purple-100 text-sm mt-2">
                  En uso: {stats.equipos.enUso} | Total: {stats.equipos.total}
                </p>
              </div>
              <div className="bg-white/20 p-3 rounded-xl backdrop-blur-sm">
                <span className="text-4xl">📹</span>
              </div>
            </div>
            <div className="bg-white/20 h-1 rounded-full mt-4">
              <div className="bg-white h-1 rounded-full" style={{width: '85%'}}></div>
            </div>
          </div>

          {/* Balance */}
          <div className="bg-gradient-to-br from-green-500 to-emerald-600 text-white p-6 rounded-2xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-green-100 text-sm font-medium uppercase tracking-wide">Balance Financiero</p>
                <p className="text-4xl font-bold mt-3">
                  ${(stats.finanzas.pagos - stats.finanzas.gastos).toLocaleString()}
                </p>
                <p className="text-green-100 text-xs mt-2">
                  💰 Ingresos: ${stats.finanzas.pagos.toLocaleString()}
                </p>
                <p className="text-green-100 text-xs">
                  💸 Gastos: ${stats.finanzas.gastos.toLocaleString()}
                </p>
              </div>
              <div className="bg-white/20 p-3 rounded-xl backdrop-blur-sm">
                <span className="text-4xl">💰</span>
              </div>
            </div>
          </div>
        </div>

        {/* Próximas Coberturas Mejorado */}
        {stats.coberturas.proximas.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-6 mb-8 border-t-4 border-blue-500">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-3 rounded-xl">
                <span className="text-3xl">📅</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-800">Próximas Coberturas (7 días)</h3>
            </div>
            <div className="space-y-3">
              {stats.coberturas.proximas.map((cobertura, index) => (
                <div 
                  key={cobertura.id} 
                  className="group flex justify-between items-center p-5 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl hover:from-blue-50 hover:to-purple-50 transition-all duration-300 border border-gray-200 hover:border-blue-300 hover:shadow-lg"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className="bg-gradient-to-br from-blue-500 to-purple-600 text-white w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg shadow-lg">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-900 text-lg group-hover:text-blue-600 transition-colors">
                        {cobertura.nombre_evento}
                      </h4>
                      <p className="text-sm text-gray-600 flex items-center gap-2 mt-1">
                        <span>📍</span>
                        {cobertura.ubicacion || 'Sin ubicación'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right mr-4">
                    <p className="text-sm font-bold text-blue-600 flex items-center gap-2 justify-end">
                      <span>📆</span>
                      {cobertura.fecha_evento}
                    </p>
                    <p className="text-sm text-gray-500 flex items-center gap-2 justify-end mt-1">
                      <span>🕐</span>
                      {cobertura.hora_inicio ? cobertura.hora_inicio.substring(0, 5) : '-'}
                    </p>
                  </div>
                  <button
                    onClick={() => navigate('/coberturas')}
                    className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-2 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 shadow-md hover:shadow-lg font-medium"
                  >
                    Ver detalles →
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Módulos del Sistema Mejorados */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-gradient-to-br from-purple-500 to-pink-600 p-3 rounded-xl">
              <span className="text-3xl">🎯</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-800">Módulos del Sistema</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {modules.map((module) => (
              <button
                key={module.name}
                onClick={() => navigate(module.path)}
                className={`group bg-gradient-to-br ${module.color} text-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 relative overflow-hidden`}
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
                <div className="relative z-10">
                  <div className="text-6xl mb-4 transform group-hover:scale-110 transition-transform duration-300">
                    {module.icon}
                  </div>
                  <h3 className="text-2xl font-bold">{module.name}</h3>
                  <p className="text-sm opacity-80 mt-2">Gestionar {module.name.toLowerCase()}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Resumen Rápido Mejorado */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-blue-500 to-blue-700 text-white p-6 rounded-2xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-12 -mt-12"></div>
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">✅</span>
                <h3 className="text-lg font-bold">Estado del Sistema</h3>
              </div>
              <p className="text-3xl font-bold mb-2">Operativo</p>
              <p className="text-blue-100 text-sm">Todos los módulos funcionando correctamente</p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-emerald-700 text-white p-6 rounded-2xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-12 -mt-12"></div>
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">📊</span>
                <h3 className="text-lg font-bold">Actividad Reciente</h3>
              </div>
              <p className="text-3xl font-bold mb-2">Alta</p>
              <p className="text-green-100 text-sm">{stats.coberturas.mes} coberturas este mes</p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-pink-700 text-white p-6 rounded-2xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-12 -mt-12"></div>
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">⚡</span>
                <h3 className="text-lg font-bold">Rendimiento</h3>
              </div>
              <p className="text-3xl font-bold mb-2">Excelente</p>
              <p className="text-purple-100 text-sm">Sistema optimizado y estable</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;