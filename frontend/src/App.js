import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './utils/AuthContext';
import PrivateRoute from './components/PrivateRoute';

import Login from './components/Login';
import Registro from './components/Registro';
import RecuperarPassword from './components/RecuperarPassword';
import ConsultaPublica from './components/ConsultaPublica';
import Dashboard from './components/Dashboard';
import Reparaciones from './components/Reparaciones';
import MisReparaciones from './components/MisReparaciones';
import Usuarios from './components/Usuarios';
import Repuestos from './components/Repuestos';

const HomeRedirect = () => {
  const { usuario } = useAuth();
  if (!usuario) return <Navigate to="/login" />;
  if (usuario.rol === 'admin') return <Navigate to="/dashboard" />;
  if (usuario.rol === 'tecnico') return <Navigate to="/reparaciones" />;
  return <Navigate to="/mis-reparaciones" />;
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Rutas públicas */}
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/recuperar-password" element={<RecuperarPassword />} />
          <Route path="/consulta" element={<ConsultaPublica />} />

          {/* Ruta raíz - redirección según rol */}
          <Route path="/" element={<HomeRedirect />} />

          {/* Rutas privadas - Admin */}
          <Route path="/dashboard" element={
            <PrivateRoute roles={['admin']}>
              <Dashboard />
            </PrivateRoute>
          } />
          <Route path="/usuarios" element={
            <PrivateRoute roles={['admin']}>
              <Usuarios />
            </PrivateRoute>
          } />
          <Route path="/repuestos" element={
            <PrivateRoute roles={['admin']}>
              <Repuestos />
            </PrivateRoute>
          } />

          {/* Rutas privadas - Admin + Técnico */}
          <Route path="/reparaciones" element={
            <PrivateRoute roles={['admin', 'tecnico']}>
              <Reparaciones />
            </PrivateRoute>
          } />

          {/* Rutas privadas - Cliente */}
          <Route path="/mis-reparaciones" element={
            <PrivateRoute roles={['cliente']}>
              <MisReparaciones />
            </PrivateRoute>
          } />

          {/* 404 */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
