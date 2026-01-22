import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Clientes from './pages/Clientes';
import Reportes from './pages/Reportes';
import Equipos from './pages/Equipos';
import Finanzas from './pages/Finanzas';
import Gastos from './pages/Gastos';
import Pagos from './pages/Pagos';
import Empleados from './pages/Empleados';
import Anticipos from './pages/Anticipos';
import Coberturas from './pages/Coberturas';
import Contratos from './pages/Contratos';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        {/* Componente Toaster - ¡Esta es la línea clave! */}
        <Toaster
          position="top-right"
          reverseOrder={false}
          gutter={8}
          toastOptions={{
            duration: 3000,
            style: {
              borderRadius: '10px',
              padding: '16px',
              fontWeight: '500',
              fontSize: '14px',
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
            },
            error: {
              duration: 4000,
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />

        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/clientes" 
            element={
              <ProtectedRoute>
                <Clientes />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/contratos" 
            element={
              <ProtectedRoute>
                <Contratos />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/equipos" 
            element={
              <ProtectedRoute>
                <Equipos />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/coberturas" 
            element={
              <ProtectedRoute>
                <Coberturas />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/anticipos" 
            element={
              <ProtectedRoute>
                <Anticipos />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/pagos" 
            element={
              <ProtectedRoute>
                <Pagos />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/finanzas" 
            element={
              <ProtectedRoute>
                <Finanzas />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/gastos" 
            element={
              <ProtectedRoute>
                <Gastos />
              </ProtectedRoute>
            } 
          />

          <Route 
  path="/reportes" 
  element={
    <ProtectedRoute>
      <Reportes />
    </ProtectedRoute>
  } 
/>

<Route 
  path="/empleados" 
  element={
    <ProtectedRoute>
      <Empleados />
    </ProtectedRoute>
  } 
/>

          {/* Redirigir la raíz al dashboard */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          
          {/* Ruta 404 */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;