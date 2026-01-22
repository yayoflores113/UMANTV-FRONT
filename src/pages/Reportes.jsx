import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import showToast from '../utils/toast';
import { generarPDF, generarExcel } from '../utils/reportes';
import clienteService from '../services/clienteService';
import contratoService from '../services/contratoService';
import equipoService from '../services/equipoService';
import finanzasService from '../services/finanzasService';
import gastoService from '../services/gastoService';

const Reportes = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');

  // Función para generar reporte de clientes
  const generarReporteClientes = async (formato) => {
    setLoading(true);
    try {
      const clientes = await clienteService.getAll();
      
      if (formato === 'pdf') {
        generarPDF.clientes(clientes);
        showToast.success('PDF de Clientes generado exitosamente');
      } else {
        generarExcel.clientes(clientes);
        showToast.success('Excel de Clientes generado exitosamente');
      }
    } catch (error) {
      showToast.error('Error al generar reporte de clientes');
    } finally {
      setLoading(false);
    }
  };

  // Función para generar reporte de contratos
  const generarReporteContratos = async (formato) => {
    setLoading(true);
    try {
      const contratos = await contratoService.getAll();
      
      if (formato === 'pdf') {
        generarPDF.contratos(contratos);
        showToast.success('PDF de Contratos generado exitosamente');
      } else {
        generarExcel.contratos(contratos);
        showToast.success('Excel de Contratos generado exitosamente');
      }
    } catch (error) {
      showToast.error('Error al generar reporte de contratos');
    } finally {
      setLoading(false);
    }
  };

  // Función para generar reporte de equipos
  const generarReporteEquipos = async (formato) => {
    setLoading(true);
    try {
      const equipos = await equipoService.getAll();
      
      if (formato === 'pdf') {
        generarPDF.equipos(equipos);
        showToast.success('PDF de Equipos generado exitosamente');
      } else {
        generarExcel.equipos(equipos);
        showToast.success('Excel de Equipos generado exitosamente');
      }
    } catch (error) {
      showToast.error('Error al generar reporte de equipos');
    } finally {
      setLoading(false);
    }
  };

  // Función para generar reporte financiero
  const generarReporteFinanciero = async (formato) => {
    if (!fechaInicio || !fechaFin) {
      showToast.error('Debes seleccionar un rango de fechas');
      return;
    }

    setLoading(true);
    try {
      const anticipos = await finanzasService.getAnticipos();
      const pagos = await finanzasService.getPagos();
      const gastos = await gastoService.getAll();

      // Filtrar por fechas
      const anticiposFiltrados = anticipos.filter(a => {
        const fecha = new Date(a.fecha_solicitud);
        return fecha >= new Date(fechaInicio) && fecha <= new Date(fechaFin);
      });

      const pagosFiltrados = pagos.filter(p => {
        const fecha = new Date(p.fecha_pago);
        return fecha >= new Date(fechaInicio) && fecha <= new Date(fechaFin);
      });

      const gastosFiltrados = gastos.filter(g => {
        const fecha = new Date(g.fecha_gasto);
        return fecha >= new Date(fechaInicio) && fecha <= new Date(fechaFin);
      });
      
      if (formato === 'pdf') {
        generarPDF.financiero(anticiposFiltrados, pagosFiltrados, gastosFiltrados, fechaInicio, fechaFin);
        showToast.success('PDF Financiero generado exitosamente');
      } else {
        generarExcel.financiero(anticiposFiltrados, pagosFiltrados, gastosFiltrados, fechaInicio, fechaFin);
        showToast.success('Excel Financiero generado exitosamente');
      }
    } catch (error) {
      showToast.error('Error al generar reporte financiero');
    } finally {
      setLoading(false);
    }
  };

  // Función para generar reporte de gastos
  const generarReporteGastos = async (formato) => {
    if (!fechaInicio || !fechaFin) {
      showToast.error('Debes seleccionar un rango de fechas');
      return;
    }

    setLoading(true);
    try {
      const gastos = await gastoService.getAll();

      // Filtrar por fechas
      const gastosFiltrados = gastos.filter(g => {
        const fecha = new Date(g.fecha_gasto);
        return fecha >= new Date(fechaInicio) && fecha <= new Date(fechaFin);
      });
      
      if (formato === 'pdf') {
        generarPDF.gastos(gastosFiltrados, fechaInicio, fechaFin);
        showToast.success('PDF de Gastos generado exitosamente');
      } else {
        generarExcel.gastos(gastosFiltrados, fechaInicio, fechaFin);
        showToast.success('Excel de Gastos generado exitosamente');
      }
    } catch (error) {
      showToast.error('Error al generar reporte de gastos');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-blue-600 hover:text-blue-800 mb-4 flex items-center"
          >
            ← Volver al Dashboard
          </button>
          <h1 className="text-3xl font-bold text-gray-800">📊 Centro de Reportes</h1>
          <p className="text-gray-600 mt-2">Genera y exporta reportes en PDF o Excel</p>
        </div>

        {/* Selector de fechas para reportes que lo requieren */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">📅 Filtro de Fechas (Para reportes financieros)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Fecha Inicio</label>
              <input
                type="date"
                value={fechaInicio}
                onChange={(e) => setFechaInicio(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Fecha Fin</label>
              <input
                type="date"
                value={fechaFin}
                onChange={(e) => setFechaFin(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Tarjetas de reportes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Reporte de Clientes */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center mb-4">
              <div className="text-4xl mr-4">👥</div>
              <div>
                <h3 className="text-xl font-bold">Clientes</h3>
                <p className="text-gray-600 text-sm">Listado completo de clientes</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => generarReporteClientes('pdf')}
                disabled={loading}
                className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition disabled:opacity-50"
              >
                📄 PDF
              </button>
              <button
                onClick={() => generarReporteClientes('excel')}
                disabled={loading}
                className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition disabled:opacity-50"
              >
                📊 Excel
              </button>
            </div>
          </div>

          {/* Reporte de Contratos */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center mb-4">
              <div className="text-4xl mr-4">📄</div>
              <div>
                <h3 className="text-xl font-bold">Contratos</h3>
                <p className="text-gray-600 text-sm">Todos los contratos registrados</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => generarReporteContratos('pdf')}
                disabled={loading}
                className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition disabled:opacity-50"
              >
                📄 PDF
              </button>
              <button
                onClick={() => generarReporteContratos('excel')}
                disabled={loading}
                className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition disabled:opacity-50"
              >
                📊 Excel
              </button>
            </div>
          </div>

          {/* Reporte de Equipos */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center mb-4">
              <div className="text-4xl mr-4">📹</div>
              <div>
                <h3 className="text-xl font-bold">Inventario de Equipos</h3>
                <p className="text-gray-600 text-sm">Equipos con estado y disponibilidad</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => generarReporteEquipos('pdf')}
                disabled={loading}
                className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition disabled:opacity-50"
              >
                📄 PDF
              </button>
              <button
                onClick={() => generarReporteEquipos('excel')}
                disabled={loading}
                className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition disabled:opacity-50"
              >
                📊 Excel
              </button>
            </div>
          </div>

          {/* Reporte Financiero */}
          <div className="bg-white rounded-lg shadow-md p-6 border-2 border-yellow-400">
            <div className="flex items-center mb-4">
              <div className="text-4xl mr-4">💰</div>
              <div>
                <h3 className="text-xl font-bold">Reporte Financiero</h3>
                <p className="text-gray-600 text-sm">Anticipos, pagos y gastos</p>
                <p className="text-xs text-yellow-600 mt-1">⚠️ Requiere rango de fechas</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => generarReporteFinanciero('pdf')}
                disabled={loading || !fechaInicio || !fechaFin}
                className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition disabled:opacity-50"
              >
                📄 PDF
              </button>
              <button
                onClick={() => generarReporteFinanciero('excel')}
                disabled={loading || !fechaInicio || !fechaFin}
                className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition disabled:opacity-50"
              >
                📊 Excel
              </button>
            </div>
          </div>

          {/* Reporte de Gastos */}
          <div className="bg-white rounded-lg shadow-md p-6 border-2 border-yellow-400">
            <div className="flex items-center mb-4">
              <div className="text-4xl mr-4">💵</div>
              <div>
                <h3 className="text-xl font-bold">Gastos Detallados</h3>
                <p className="text-gray-600 text-sm">Análisis de gastos por categoría</p>
                <p className="text-xs text-yellow-600 mt-1">⚠️ Requiere rango de fechas</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => generarReporteGastos('pdf')}
                disabled={loading || !fechaInicio || !fechaFin}
                className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition disabled:opacity-50"
              >
                📄 PDF
              </button>
              <button
                onClick={() => generarReporteGastos('excel')}
                disabled={loading || !fechaInicio || !fechaFin}
                className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition disabled:opacity-50"
              >
                📊 Excel
              </button>
            </div>
          </div>
        </div>

        {/* Loading overlay */}
        {loading && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-gray-700 font-medium">Generando reporte...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reportes;