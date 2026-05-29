import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useAuth } from '../utils/AuthContext';
import { Smartphone, ClipboardList, Search } from 'lucide-react';

/* Layout exclusivo para clientes: sin sidebar, barra superior simple */
const ClientLayout = ({ children }) => {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const initials = usuario ? `${usuario.nombre[0]}${usuario.apellido[0]}`.toUpperCase() : 'C';

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>

      {/* Barra superior */}
      <header style={{
        background: 'white',
        borderBottom: '1px solid var(--border)',
        boxShadow: 'var(--shadow-sm)',
        position: 'sticky', top: 0, zIndex: 100,
      }}>
        <div style={{
          maxWidth: 920, margin: '0 auto',
          padding: '0 24px', height: 62,
          display: 'flex', alignItems: 'center', gap: 20,
        }}>

          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginRight: 8 }}>
            <Smartphone size={20} color="var(--primary)" />
            <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.15rem', color: 'var(--primary)' }}>
              Cell<span style={{ color: 'var(--accent)' }}>Fix</span>
            </span>
          </div>

          {/* Links de navegación */}
          <nav style={{ display: 'flex', gap: 4, flex: 1 }}>
            <NavLink
              to="/mis-reparaciones"
              style={({ isActive }) => ({
                padding: '6px 14px', borderRadius: 999,
                fontSize: '0.875rem', fontWeight: 500,
                textDecoration: 'none',
                display: 'inline-flex', alignItems: 'center', gap: 6,
                background: isActive ? 'rgba(15,76,117,0.08)' : 'transparent',
                color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                transition: 'all 0.15s',
              })}
            >
              <ClipboardList size={14} /> Mis Reparaciones
            </NavLink>
            <NavLink
              to="/consulta"
              style={({ isActive }) => ({
                padding: '6px 14px', borderRadius: 999,
                fontSize: '0.875rem', fontWeight: 500,
                textDecoration: 'none',
                display: 'inline-flex', alignItems: 'center', gap: 6,
                background: isActive ? 'rgba(15,76,117,0.08)' : 'transparent',
                color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                transition: 'all 0.15s',
              })}
            >
              <Search size={14} /> Consultar Estado
            </NavLink>
          </nav>

          {/* Info del usuario + cerrar sesión */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: '50%',
              background: 'var(--accent)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: '0.8rem', color: 'white',
              flexShrink: 0,
            }}>
              {initials}
            </div>
            <div style={{ lineHeight: 1.2 }}>
              <p style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)' }}>
                {usuario?.nombre} {usuario?.apellido}
              </p>
              <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Cliente</p>
            </div>
            <button
              onClick={() => { logout(); navigate('/login'); }}
              style={{
                marginLeft: 6,
                padding: '6px 14px',
                borderRadius: 999,
                border: '1px solid var(--border)',
                background: 'transparent',
                fontSize: '0.8rem',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = '#FADBD8'; e.currentTarget.style.color = 'var(--danger)'; e.currentTarget.style.borderColor = 'var(--danger)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
            >
              Salir
            </button>
          </div>
        </div>
      </header>

      {/* Contenido */}
      <main style={{ maxWidth: 920, margin: '0 auto', padding: '32px 24px' }}>
        {children}
      </main>
    </div>
  );
};

/* Layout estándar para admin y técnico: con sidebar */
const Layout = ({ children, titulo }) => {
  const { usuario } = useAuth();
  const esCliente = usuario?.rol === 'cliente';

  if (esCliente) {
    return <ClientLayout>{children}</ClientLayout>;
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="topbar">
          <h2 className="topbar-title">{titulo}</h2>
        </div>
        <div className="page-content">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
