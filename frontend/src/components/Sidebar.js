import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import { Smartphone, LayoutDashboard, Users, Settings2, Wrench, ClipboardList, Search, LogOut } from 'lucide-react';

const Sidebar = () => {
  const { usuario, logout, esAdmin, esTecnico } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = usuario ? `${usuario.nombre[0]}${usuario.apellido[0]}`.toUpperCase() : 'U';

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h2><Smartphone size={18} style={{ verticalAlign: 'middle', marginRight: 6 }} /> Cell<span>Fix</span></h2>
        <p>Gestión de Reparaciones</p>
      </div>

      <nav className="sidebar-nav">
        {esAdmin() && (
          <>
            <p className="nav-section-title">Administración</p>
            <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <span className="icon"><LayoutDashboard size={16} /></span> Dashboard
            </NavLink>
            <NavLink to="/usuarios" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <span className="icon"><Users size={16} /></span> Usuarios
            </NavLink>
            <NavLink to="/repuestos" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <span className="icon"><Settings2 size={16} /></span> Repuestos
            </NavLink>
          </>
        )}

        <p className="nav-section-title">Operaciones</p>

        {(esAdmin() || esTecnico()) && (
          <NavLink to="/reparaciones" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span className="icon"><Wrench size={16} /></span> Reparaciones
          </NavLink>
        )}

        {!esAdmin() && !esTecnico() && (
          <NavLink to="/mis-reparaciones" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span className="icon"><ClipboardList size={16} /></span> Mis Reparaciones
          </NavLink>
        )}

        <NavLink to="/consulta" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <span className="icon"><Search size={16} /></span> Consulta Pública
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">{initials}</div>
          <div>
            <p className="user-name">{usuario?.nombre} {usuario?.apellido}</p>
            <p className="user-role">{usuario?.rol}</p>
          </div>
        </div>
        <button className="btn-logout" onClick={handleLogout}>
          <LogOut size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} /> Cerrar Sesión
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
