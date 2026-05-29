import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';

const PrivateRoute = ({ children, roles }) => {
  const { usuario, cargando } = useAuth();

  if (cargando) return <div className="spinner" />;
  if (!usuario) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(usuario.rol)) return <Navigate to="/" replace />;

  return children;
};

export default PrivateRoute;
