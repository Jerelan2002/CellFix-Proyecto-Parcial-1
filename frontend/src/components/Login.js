import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import { Smartphone, Search } from 'lucide-react';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      setError('Por favor ingresa tu email y contraseña');
      return;
    }
    setCargando(true);
    try {
      const usuario = await login(form.email, form.password);
      if (usuario.rol === 'admin') navigate('/dashboard');
      else if (usuario.rol === 'tecnico') navigate('/reparaciones');
      else navigate('/mis-reparaciones');
    } catch (err) {
      setError(err.response?.data?.mensaje || 'Error al iniciar sesión');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <h1><Smartphone size={22} style={{ verticalAlign: 'middle', marginRight: 6 }} /> Cell<span>Fix</span></h1>
          <p>Sistema de gestión de reparaciones</p>
        </div>
        <h2 className="auth-title">Iniciar Sesión</h2>
        <p className="auth-subtitle">Ingresa tus credenciales para continuar</p>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Correo electrónico</label>
            <input
              type="email"
              name="email"
              className="form-control"
              placeholder="usuario@ejemplo.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Contraseña</label>
            <input
              type="password"
              name="password"
              className="form-control"
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>
          <div style={{ textAlign: 'right', marginBottom: 18 }}>
            <Link to="/recuperar-password" style={{ fontSize: '0.83rem', color: 'var(--primary)' }}>
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={cargando}>
            {cargando ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>

        <div style={{ marginTop: 24, textAlign: 'center', fontSize: '0.85rem' }}>
          <Link to="/consulta" style={{ color: 'var(--accent)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Search size={14} /> Consultar estado de mi equipo sin cuenta
          </Link>
        </div>

        <div style={{ marginTop: 12, textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          ¿No tienes cuenta?{' '}
          <Link to="/registro" style={{ color: 'var(--primary)', fontWeight: 500 }}>
            Regístrate
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
