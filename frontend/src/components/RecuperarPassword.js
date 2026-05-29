import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../utils/api';
import { Smartphone, Mail } from 'lucide-react';

const RecuperarPassword = () => {
  const [email, setEmail] = useState('');
  const [enviado, setEnviado] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCargando(true);
    setError('');
    try {
      await authService.recuperarPassword(email);
      setEnviado(true);
    } catch (err) {
      setError('Error al procesar la solicitud. Intenta de nuevo.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <h1><Smartphone size={22} style={{ verticalAlign: 'middle', marginRight: 6 }} /> Cell<span>Fix</span></h1>
        </div>
        {enviado ? (
          <div style={{ textAlign: 'center' }}>
            <div style={{ marginBottom: 12, color: 'var(--primary)' }}><Mail size={40} /></div>
            <h2 className="auth-title">Revisa tu correo</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '12px 0 24px' }}>
              Si el email <strong>{email}</strong> está registrado, recibirás instrucciones para restablecer tu contraseña.
            </p>
            <Link to="/login" className="btn btn-primary" style={{ display: 'inline-flex', justifyContent: 'center' }}>
              Volver al inicio
            </Link>
          </div>
        ) : (
          <>
            <h2 className="auth-title">Recuperar Contraseña</h2>
            <p className="auth-subtitle">Ingresa tu email y te enviaremos instrucciones</p>
            {error && <div className="alert alert-danger">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Correo electrónico</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="tu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={cargando}>
                {cargando ? 'Enviando...' : 'Enviar instrucciones'}
              </button>
            </form>
            <div style={{ marginTop: 20, textAlign: 'center', fontSize: '0.85rem' }}>
              <Link to="/login" style={{ color: 'var(--primary)' }}>← Volver al login</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default RecuperarPassword;
