import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { reparacionService } from '../utils/api';
import { Package, Search, Clock, Wrench, CheckCircle, PartyPopper, XCircle, Smartphone, Check } from 'lucide-react';

const ESTADO_INFO = {
  recibido:           { label: 'Equipo Recibido',    Icon: Package,      color: '#1B6CA8', desc: 'Tu equipo ha sido recibido en nuestro taller.' },
  en_diagnostico:     { label: 'En Diagnóstico',     Icon: Search,       color: '#D68910', desc: 'Estamos evaluando el problema de tu equipo.' },
  esperando_repuesto: { label: 'Esperando Repuesto', Icon: Clock,        color: '#CA6F1E', desc: 'Estamos a la espera de los repuestos necesarios.' },
  en_reparacion:      { label: 'En Reparación',      Icon: Wrench,       color: '#1E8449', desc: 'Tu equipo está siendo reparado por nuestro técnico.' },
  reparado:           { label: '¡Reparado!',         Icon: CheckCircle,  color: '#1A7E42', desc: 'Tu equipo está listo. Por favor pasa a retirarlo.' },
  entregado:          { label: 'Entregado',          Icon: PartyPopper,  color: '#495057', desc: 'El equipo fue entregado al cliente.' },
  no_reparable:       { label: 'No Reparable',       Icon: XCircle,      color: '#C0392B', desc: 'Lamentablemente el equipo no pudo ser reparado.' },
};

const PASOS_C  = ['recibido', 'en_diagnostico', 'en_reparacion', 'reparado', 'entregado'];
const LABELS_C = ['Recibido', 'Diagnóstico', 'Reparación', 'Listo', 'Entregado'];

const MiniTracker = ({ estado }) => {
  if (estado === 'no_reparable') return (
    <div style={{ textAlign: 'center', padding: '14px 0 8px' }}>
      <XCircle size={26} style={{ color: '#C0392B' }} />
      <p style={{ color: '#C0392B', fontWeight: 600, fontSize: '0.82rem', marginTop: 6 }}>Equipo no reparable</p>
    </div>
  );
  const idx     = PASOS_C.indexOf(estado);
  const current = idx === -1 ? 0 : idx;
  return (
    <div style={{ padding: '10px 0 6px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start' }}>
        {PASOS_C.map((paso, i) => (
          <React.Fragment key={paso}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
              <div style={{
                width: 30, height: 30, borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background:  i < current ? '#2ECC71' : i === current ? '#FF6B35' : '#DDE3EC',
                color:       i <= current ? 'white' : '#9AA5B1',
                fontSize:    '0.68rem', fontWeight: 700,
                boxShadow:   i === current ? '0 0 0 4px rgba(255,107,53,0.2)' : 'none',
                animation:   i === current ? 'client-pulse 2s infinite' : 'none',
                transition:  'all 0.3s',
              }}>
                {i < current ? <Check size={12} /> : i + 1}
              </div>
              <span style={{
                fontSize: '0.57rem', marginTop: 4, textAlign: 'center',
                color:      i < current ? '#2ECC71' : i === current ? '#FF6B35' : '#9AA5B1',
                fontWeight: i === current ? 700 : 400,
                maxWidth:   44,
              }}>
                {LABELS_C[i]}
              </span>
            </div>
            {i < PASOS_C.length - 1 && (
              <div style={{
                height: 3, flex: 2, marginTop: 13, borderRadius: 4,
                background: i < current ? 'linear-gradient(90deg,#2ECC71,#27AE60)' : '#DDE3EC',
                transition: 'all 0.4s',
              }} />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

const ConsultaPublica = () => {
  const navigate = useNavigate();
  const [codigo, setCodigo] = useState('');
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleBuscar = async (e) => {
    e.preventDefault();
    if (!codigo.trim()) {
      setError('Ingresa el código de reparación');
      return;
    }
    setCargando(true);
    setError('');
    setResultado(null);
    try {
      const { data } = await reparacionService.buscarPorCodigo(codigo.toUpperCase().trim());
      setResultado(data.datos);
    } catch (err) {
      setError(err.response?.status === 404
        ? 'No se encontró ninguna reparación con ese código.'
        : 'Error al consultar. Intenta de nuevo.');
    } finally {
      setCargando(false);
    }
  };

  const info = resultado ? ESTADO_INFO[resultado.estado] : null;

  return (
    <div className="consulta-page">
      <div className="consulta-card">
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ marginBottom: 8, color: 'var(--primary)' }}><Smartphone size={40} /></div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.7rem', color: 'var(--primary)' }}>
            Cell<span style={{ color: 'var(--accent)' }}>Fix</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>Consulta el estado de tu reparación</p>
        </div>

        <form onSubmit={handleBuscar}>
          <div className="form-group">
            <label className="form-label" style={{ fontSize: '0.9rem' }}>
              Código de reparación
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="Ej: REP-2024-00001"
              value={codigo}
              onChange={(e) => { setCodigo(e.target.value); setError(''); }}
              style={{ fontSize: '1rem', letterSpacing: '1px', textTransform: 'uppercase' }}
            />
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 6 }}>
              El código fue entregado al dejar tu equipo en el taller.
            </p>
          </div>
          {error && <div className="alert alert-danger">{error}</div>}
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', display: 'flex', alignItems: 'center', gap: 6 }} disabled={cargando}>
            {cargando ? 'Buscando...' : <><Search size={15} /> Consultar Estado</>}
          </button>
        </form>

        {resultado && info && (
          <div className="result-appear" style={{ marginTop: 28, padding: 24, background: 'var(--surface-2)', borderRadius: 'var(--radius)', border: `2px solid ${info.color}22` }}>
            <div className="estado-result">
              <div className="estado-icon" style={{ color: info.color }}><info.Icon size={36} /></div>
              <div style={{ display: 'inline-flex', alignItems: 'center', padding: '6px 16px', borderRadius: 100, background: `${info.color}15`, color: info.color, fontWeight: 700, fontSize: '0.9rem', marginBottom: 8 }}>
                {info.label}
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 6 }}>{info.desc}</p>
            </div>

            <div style={{ marginTop: 4, marginBottom: 16 }}>
              <p style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.9px', marginBottom: 6 }}>
                Progreso
              </p>
              <MiniTracker estado={resultado.estado} />
            </div>

            <div style={{ marginTop: 16, display: 'grid', gap: 10 }}>
              {resultado.equipo && (
                <div style={{ padding: '12px 16px', background: 'white', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 2 }}>EQUIPO</p>
                  <p style={{ fontWeight: 600 }}>{resultado.equipo.marca} {resultado.equipo.modelo} {resultado.equipo.color ? `(${resultado.equipo.color})` : ''}</p>
                </div>
              )}
              {resultado.diagnostico && (
                <div style={{ padding: '12px 16px', background: 'white', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 2 }}>DIAGNÓSTICO</p>
                  <p>{resultado.diagnostico}</p>
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div style={{ padding: '12px 16px', background: 'white', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 2 }}>INGRESADO</p>
                  <p style={{ fontWeight: 500 }}>{new Date(resultado.fecha_ingreso).toLocaleDateString('es-EC')}</p>
                </div>
                {resultado.fecha_entrega_estimada && (
                  <div style={{ padding: '12px 16px', background: 'white', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 2 }}>ENTREGA ESTIMADA</p>
                    <p style={{ fontWeight: 500 }}>{new Date(resultado.fecha_entrega_estimada).toLocaleDateString('es-EC')}</p>
                  </div>
                )}
              </div>
              {resultado.costo_total > 0 && (
                <div style={{ padding: '12px 16px', background: 'white', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 2 }}>COSTO TOTAL</p>
                  <p style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--primary)' }}>${parseFloat(resultado.costo_total).toFixed(2)}</p>
                </div>
              )}
            </div>
          </div>
        )}

        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => navigate(-1)}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            ← Volver
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConsultaPublica;
