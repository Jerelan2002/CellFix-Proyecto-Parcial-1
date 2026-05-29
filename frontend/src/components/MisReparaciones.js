import React, { useState, useEffect } from 'react';
import Layout from './Layout';
import { reparacionService, usuarioService } from '../utils/api';
import { useAuth } from '../utils/AuthContext';
import { Package, Search, Clock, Wrench, CheckCircle, PartyPopper, XCircle, Smartphone, HardHat, Calendar, Check } from 'lucide-react';

const ESTADO_CONFIG = {
  recibido:           { label: 'Recibido',            Icon: Package,      color: '#1B6CA8', bg: '#EBF5FB', gradient: 'linear-gradient(135deg,#1B6CA8,#3498DB)' },
  en_diagnostico:     { label: 'En Diagnóstico',      Icon: Search,       color: '#B7770D', bg: '#FEF9E7', gradient: 'linear-gradient(135deg,#D68910,#F4D03F)' },
  esperando_repuesto: { label: 'Esperando Repuesto',  Icon: Clock,        color: '#CA6F1E', bg: '#FDEBD0', gradient: 'linear-gradient(135deg,#CA6F1E,#E67E22)' },
  en_reparacion:      { label: 'En Reparación',       Icon: Wrench,       color: '#1E8449', bg: '#E8F8F5', gradient: 'linear-gradient(135deg,#1E8449,#27AE60)' },
  reparado:           { label: '¡Reparado!',          Icon: CheckCircle,  color: '#1A7E42', bg: '#D5F5E3', gradient: 'linear-gradient(135deg,#1A7E42,#2ECC71)' },
  entregado:          { label: 'Entregado',           Icon: PartyPopper,  color: '#495057', bg: '#F3F4F6', gradient: 'linear-gradient(135deg,#495057,#ADB5BD)' },
  no_reparable:       { label: 'No Reparable',        Icon: XCircle,      color: '#C0392B', bg: '#FADBD8', gradient: 'linear-gradient(135deg,#C0392B,#E74C3C)' },
};

const PASOS       = ['recibido', 'en_diagnostico', 'en_reparacion', 'reparado', 'entregado'];
const PASO_LABELS = ['Recibido', 'Diagnóstico', 'En Reparación', 'Reparado', 'Entregado'];

function useCounter(target, duration = 700) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (target === 0) { setVal(0); return; }
    let startTime = null;
    let rafId;
    const step = (ts) => {
      if (!startTime) startTime = ts;
      const prog = Math.min((ts - startTime) / duration, 1);
      setVal(Math.round(prog * target));
      if (prog < 1) rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);
  return val;
}

const ProgressTracker = ({ estado }) => {
  if (estado === 'no_reparable') {
    return (
      <div style={{ textAlign: 'center', padding: '12px 0 20px' }}>
        <div style={{ marginBottom: 6, color: '#C0392B' }}><XCircle size={32} /></div>
        <p style={{ color: '#C0392B', fontWeight: 600, fontSize: '0.9rem' }}>Equipo no reparable</p>
      </div>
    );
  }

  const idx     = PASOS.indexOf(estado);
  const current = idx === -1 ? 0 : idx;

  return (
    <div style={{ padding: '6px 0 18px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start' }}>
        {PASOS.map((paso, i) => (
          <React.Fragment key={paso}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
              <div style={{
                width: 34, height: 34, borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background:  i < current ? '#2ECC71' : i === current ? '#FF6B35' : '#DDE3EC',
                color:       i <= current ? 'white' : 'var(--text-muted)',
                fontSize:    '0.75rem',
                fontWeight:  700,
                boxShadow:   i === current ? '0 0 0 5px rgba(255,107,53,0.22)' : 'none',
                transition:  'all 0.3s',
                animation:   i === current ? 'client-pulse 2s infinite' : 'none',
                zIndex: 1,
              }}>
                {i < current ? <Check size={14} /> : i + 1}
              </div>
              <span style={{
                fontSize: '0.6rem', marginTop: 5, textAlign: 'center',
                color:      i < current ? '#2ECC71' : i === current ? '#FF6B35' : 'var(--text-muted)',
                fontWeight: i === current ? 700 : 400,
                maxWidth:   56,
              }}>
                {PASO_LABELS[i]}
              </span>
            </div>
            {i < PASOS.length - 1 && (
              <div style={{
                height: 3, flex: 2, marginTop: 15, marginBottom: 20, borderRadius: 4,
                background: i < current
                  ? 'linear-gradient(90deg,#2ECC71,#27AE60)'
                  : 'var(--border)',
                transition: 'all 0.4s',
              }} />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

/* ─── Modal: Nueva solicitud de reparación ─── */
const FORM_INICIAL = {
  marca: '', modelo: '', imei: '', color: '',
  descripcion_problema: '', observaciones_ingreso: '', tecnico_id: '',
};

const ModalSolicitud = ({ tecnicos, onClose, onGuardar }) => {
  const [form, setForm]     = useState(FORM_INICIAL);
  const [error, setError]   = useState('');
  const [cargando, setCargando] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.marca || !form.modelo || !form.descripcion_problema) {
      setError('Marca, modelo y descripción del problema son obligatorios');
      return;
    }
    if (form.imei && !/^\d{15}$/.test(form.imei)) {
      setError('El IMEI debe contener exactamente 15 dígitos numéricos');
      return;
    }
    setCargando(true);
    setError('');
    try {
      await reparacionService.solicitar(form);
      onGuardar();
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.mensaje || 'Error al registrar la solicitud');
      setCargando(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 520 }}>
        <div className="modal-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Smartphone size={16} /> Nueva Solicitud de Reparación</h3>
          <button className="btn-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-danger">{error}</div>}

            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 18 }}>
              Ingresa los datos de tu equipo y te asignamos un técnico para revisarlo.
            </p>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Marca *</label>
                <input name="marca" className="form-control" placeholder="Ej: Samsung, iPhone…" value={form.marca} onChange={handle} />
              </div>
              <div className="form-group">
                <label className="form-label">Modelo *</label>
                <input name="modelo" className="form-control" placeholder="Ej: Galaxy A52" value={form.modelo} onChange={handle} />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">IMEI <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(opcional)</span></label>
                <input name="imei" className="form-control" placeholder="15 dígitos" value={form.imei} onChange={handle} maxLength={15} />
              </div>
              <div className="form-group">
                <label className="form-label">Color <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(opcional)</span></label>
                <input name="color" className="form-control" placeholder="Ej: Negro, Blanco…" value={form.color} onChange={handle} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Descripción del Problema *</label>
              <textarea
                name="descripcion_problema" className="form-control" rows={3}
                placeholder="Describe qué le pasa a tu equipo con el mayor detalle posible…"
                value={form.descripcion_problema} onChange={handle}
                style={{ resize: 'vertical' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Observaciones <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(opcional)</span></label>
              <textarea
                name="observaciones_ingreso" className="form-control" rows={2}
                placeholder="Estado físico del equipo, accesorios entregados, etc."
                value={form.observaciones_ingreso} onChange={handle}
                style={{ resize: 'vertical' }}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Técnico preferido <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(opcional)</span></label>
              <select name="tecnico_id" className="form-control" value={form.tecnico_id} onChange={handle}>
                <option value="">Sin preferencia — asignar automáticamente</option>
                {tecnicos.map(t => (
                  <option key={t.id} value={t.id}>{t.nombre} {t.apellido}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={cargando} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              {cargando ? 'Enviando…' : <><CheckCircle size={14} /> Enviar Solicitud</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ─── Vista principal ─── */
const MisReparaciones = () => {
  const { usuario } = useAuth();
  const [reparaciones, setReparaciones]   = useState([]);
  const [tecnicos, setTecnicos]           = useState([]);
  const [cargando, setCargando]           = useState(true);
  const [seleccionada, setSeleccionada]   = useState(null);
  const [modalSolicitud, setModalSolicitud] = useState(false);
  const [filtro, setFiltro]               = useState('todas');

  useEffect(() => {
    const cargar = async () => {
      try {
        const [repRes, tecRes] = await Promise.all([
          reparacionService.listar(),
          usuarioService.listarTecnicos(),
        ]);
        setReparaciones(repRes.data.datos || []);
        setTecnicos(tecRes.data.datos || []);
      } catch (err) {
        console.error(err);
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, []);

  const enProceso   = reparaciones.filter(r => !['entregado', 'no_reparable', 'reparado'].includes(r.estado)).length;
  const completadas = reparaciones.filter(r => ['reparado', 'entregado'].includes(r.estado)).length;

  const cTotal       = useCounter(reparaciones.length);
  const cProceso     = useCounter(enProceso);
  const cCompletadas = useCounter(completadas);

  const reparacionesFiltradas = reparaciones.filter(r => {
    if (filtro === 'en_proceso')  return !['entregado', 'no_reparable', 'reparado'].includes(r.estado);
    if (filtro === 'completadas') return ['reparado', 'entregado'].includes(r.estado);
    return true;
  });

  if (cargando) return <Layout titulo="Mis Reparaciones"><div className="spinner" /></Layout>;

  const recargar = async () => {
    try {
      const { data } = await reparacionService.listar();
      setReparaciones(data.datos || []);
    } catch (err) { console.error(err); }
  };

  return (
    <Layout titulo="Mis Reparaciones">

      {modalSolicitud && (
        <ModalSolicitud
          tecnicos={tecnicos}
          onClose={() => setModalSolicitud(false)}
          onGuardar={() => { setModalSolicitud(false); recargar(); }}
        />
      )}

      {/* Banner de bienvenida */}
      <div style={{
        background: 'linear-gradient(135deg,#0F4C75 0%,#1B6CA8 55%,#2196F3 100%)',
        borderRadius: 'var(--radius-lg)',
        padding: '28px 32px',
        marginBottom: 24,
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 16,
        boxShadow: '0 8px 32px rgba(15,76,117,0.35)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{ position:'absolute', right:-30, top:-30, width:160, height:160, borderRadius:'50%', background:'rgba(255,255,255,0.05)' }} />
        <div style={{ position:'absolute', right:60, bottom:-50, width:120, height:120, borderRadius:'50%', background:'rgba(255,255,255,0.04)' }} />

        <div style={{ position:'relative' }}>
          <p style={{ fontSize:'0.82rem', opacity:0.72, marginBottom:4 }}>Bienvenido de vuelta</p>
          <h2 style={{ fontSize:'1.4rem', fontWeight:800, marginBottom:6 }}>
            {usuario?.nombre} {usuario?.apellido}
          </h2>
          <p style={{ fontSize:'0.85rem', opacity:0.82 }}>
            {enProceso > 0
              ? `Tienes ${enProceso} reparación${enProceso > 1 ? 'es' : ''} en proceso`
              : 'No tienes reparaciones activas en este momento'}
          </p>
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:12, alignItems:'flex-end', position:'relative' }}>
          <button
            onClick={(e) => { e.stopPropagation(); setModalSolicitud(true); }}
            style={{
              padding:'10px 20px', borderRadius:999,
              background:'var(--accent)', color:'white',
              border:'none', fontWeight:700, fontSize:'0.88rem',
              cursor:'pointer', boxShadow:'0 4px 14px rgba(255,107,53,0.45)',
              transition:'all 0.15s', whiteSpace:'nowrap',
            }}
            onMouseEnter={e => { e.currentTarget.style.background='#e55a28'; e.currentTarget.style.transform='translateY(-1px)'; }}
            onMouseLeave={e => { e.currentTarget.style.background='var(--accent)'; e.currentTarget.style.transform='none'; }}
          >
            + Nueva Reparación
          </button>

          <div style={{ display:'flex', gap:10 }}>
            {[
              { val: cTotal,       label: 'Total',       color: 'white' },
              { val: cProceso,     label: 'En proceso',  color: '#A8E6CF' },
              { val: cCompletadas, label: 'Completadas', color: '#FFD93D' },
            ].map(({ val, label, color }) => (
              <div key={label} style={{
                textAlign:'center',
                background:'rgba(255,255,255,0.13)',
                borderRadius:12, padding:'10px 16px',
                backdropFilter:'blur(8px)',
                border:'1px solid rgba(255,255,255,0.15)',
                minWidth: 65,
              }}>
                <p style={{ fontSize:'1.6rem', fontWeight:800, lineHeight:1, color }}>{val}</p>
                <p style={{ fontSize:'0.65rem', opacity:0.8, marginTop:3 }}>{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs de filtro */}
      {reparaciones.length > 0 && (
        <div style={{
          display: 'flex',
          background: 'var(--surface)',
          borderRadius: 999,
          padding: 4,
          marginBottom: 20,
          gap: 4,
          border: '1px solid var(--border)',
          boxShadow: 'var(--shadow-sm)',
        }}>
          {[
            { key: 'todas',       label: 'Todas',       count: reparaciones.length },
            { key: 'en_proceso',  label: 'En proceso',  count: enProceso },
            { key: 'completadas', label: 'Completadas', count: completadas },
          ].map(({ key, label, count }) => (
            <button
              key={key}
              onClick={() => { setFiltro(key); setSeleccionada(null); }}
              style={{
                flex: 1,
                padding: '8px 6px',
                border: 'none',
                borderRadius: 999,
                background: filtro === key ? 'var(--primary)' : 'transparent',
                color: filtro === key ? 'white' : 'var(--text-muted)',
                fontWeight: filtro === key ? 700 : 400,
                fontSize: '0.82rem',
                cursor: 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              {label}
              <span style={{
                fontSize: '0.68rem',
                fontWeight: 700,
                padding: '1px 7px',
                borderRadius: 100,
                background: filtro === key ? 'rgba(255,255,255,0.2)' : 'var(--surface-2)',
                color: filtro === key ? 'white' : 'var(--text-muted)',
                transition: 'all 0.2s',
              }}>
                {count}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Lista de reparaciones */}
      {reparaciones.length === 0 ? (
        <div className="card" style={{ textAlign:'center', padding:'60px 24px' }}>
          <div style={{ marginBottom:16, color: 'var(--text-muted)' }}><Smartphone size={64} /></div>
          <h3 style={{ marginBottom:8 }}>No tienes reparaciones registradas</h3>
          <p style={{ color:'var(--text-muted)', fontSize:'0.9rem' }}>
            Cuando dejes tu equipo en el taller, podrás ver el estado aquí.
          </p>
        </div>
      ) : reparacionesFiltradas.length === 0 ? (
        <div className="card" style={{ textAlign:'center', padding:'48px 24px' }}>
          <p style={{ color:'var(--text-muted)', fontSize:'0.9rem' }}>
            No hay reparaciones en esta categoría.
          </p>
        </div>
      ) : (
        <div style={{ display:'grid', gap:14 }}>
          {reparacionesFiltradas.map((r, i) => {
            const cfg      = ESTADO_CONFIG[r.estado] || ESTADO_CONFIG.recibido;
            const expandida = seleccionada?.id === r.id;

            return (
              <div
                key={r.id}
                className="client-repair-card"
                onClick={() => setSeleccionada(expandida ? null : r)}
                style={{
                  background: 'white',
                  borderRadius: 'var(--radius-lg)',
                  overflow: 'hidden',
                  boxShadow: expandida ? 'var(--shadow-md)' : 'var(--shadow-sm)',
                  border: `1px solid ${expandida ? cfg.color + '50' : 'var(--border)'}`,
                  cursor: 'pointer',
                  transition: 'box-shadow 0.25s ease, border-color 0.25s ease, transform 0.25s ease',
                  transform: expandida ? 'translateY(-2px)' : 'none',
                  animation: 'card-slide-in 0.35s ease both',
                  animationDelay: `${i * 0.07}s`,
                }}
              >
                {/* Franja de color por estado */}
                <div style={{ height: 5, background: cfg.gradient }} />

                <div style={{ padding:'18px 22px' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:14 }}>

                    {/* Ícono de estado */}
                    <div style={{
                      width:52, height:52, borderRadius:14, flexShrink:0,
                      background: cfg.bg,
                      display:'flex', alignItems:'center', justifyContent:'center',
                      color: cfg.color,
                      border:`1.5px solid ${cfg.color}25`,
                      boxShadow:`0 2px 8px ${cfg.color}20`,
                    }}>
                      <cfg.Icon size={26} />
                    </div>

                    {/* Info */}
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap', marginBottom:3 }}>
                        <strong style={{ fontFamily:'Syne,sans-serif', fontSize:'0.95rem' }}>{r.codigo}</strong>
                        <span style={{
                          display:'inline-flex', alignItems:'center',
                          padding:'2px 9px', borderRadius:100,
                          fontSize:'0.68rem', fontWeight:700,
                          background: cfg.bg, color: cfg.color,
                          border:`1px solid ${cfg.color}30`,
                        }}>
                          {cfg.label}
                        </span>
                      </div>
                      <p style={{ color:'var(--text-muted)', fontSize:'0.84rem' }}>
                        {r.equipo?.marca} {r.equipo?.modelo}
                      </p>
                    </div>

                    {/* Costo + toggle */}
                    <div style={{ textAlign:'right', flexShrink:0 }}>
                      {r.costo_total > 0 && (
                        <p style={{ fontWeight:700, color:'var(--primary)', fontSize:'1.05rem' }}>
                          ${parseFloat(r.costo_total).toFixed(2)}
                        </p>
                      )}
                      <p style={{ fontSize:'0.73rem', color:'var(--text-muted)' }}>
                        {new Date(r.fecha_ingreso).toLocaleDateString('es-EC')}
                      </p>
                      <p style={{
                        fontSize:'0.75rem', fontWeight:600, marginTop:4,
                        color: cfg.color,
                      }}>
                        {expandida ? '▲ Ocultar' : '▼ Ver detalles'}
                      </p>
                    </div>
                  </div>

                  {/* Panel de detalles expandido */}
                  {expandida && (
                    <div style={{ marginTop:18, borderTop:`2px dashed ${cfg.color}30`, paddingTop:18 }}>
                      <p style={{
                        fontSize:'0.7rem', fontWeight:700,
                        color:'var(--text-muted)', marginBottom:10,
                        textTransform:'uppercase', letterSpacing:'0.9px',
                      }}>
                        Progreso de la reparación
                      </p>
                      <ProgressTracker estado={r.estado} />

                      {(r.diagnostico || r.solucion || r.tecnico || r.fecha_entrega_estimada) && (
                        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(175px,1fr))', gap:10, marginTop:4 }}>
                          {r.diagnostico && (
                            <div style={{ padding:'12px 14px', background:'var(--surface-2)', borderRadius:10, borderLeft:`3px solid ${cfg.color}` }}>
                              <p style={{ fontSize:'0.65rem', color:'var(--text-muted)', marginBottom:4, fontWeight:700, textTransform:'uppercase' }}>Diagnóstico</p>
                              <p style={{ fontSize:'0.84rem', lineHeight:1.45 }}>{r.diagnostico}</p>
                            </div>
                          )}
                          {r.solucion && (
                            <div style={{ padding:'12px 14px', background:'var(--surface-2)', borderRadius:10, borderLeft:'3px solid #2ECC71' }}>
                              <p style={{ fontSize:'0.65rem', color:'var(--text-muted)', marginBottom:4, fontWeight:700, textTransform:'uppercase' }}>Solución aplicada</p>
                              <p style={{ fontSize:'0.84rem', lineHeight:1.45 }}>{r.solucion}</p>
                            </div>
                          )}
                          {r.tecnico && (
                            <div style={{ padding:'12px 14px', background:'var(--surface-2)', borderRadius:10, borderLeft:'3px solid #9B59B6' }}>
                              <p style={{ fontSize:'0.65rem', color:'var(--text-muted)', marginBottom:4, fontWeight:700, textTransform:'uppercase' }}>Técnico</p>
                              <p style={{ fontSize:'0.84rem', fontWeight:500, display:'flex', alignItems:'center', gap:5 }}>
                                <HardHat size={14} /> {r.tecnico.nombre} {r.tecnico.apellido}
                              </p>
                            </div>
                          )}
                          {r.fecha_entrega_estimada && (
                            <div style={{ padding:'12px 14px', background:'var(--surface-2)', borderRadius:10, borderLeft:'3px solid #E67E22' }}>
                              <p style={{ fontSize:'0.65rem', color:'var(--text-muted)', marginBottom:4, fontWeight:700, textTransform:'uppercase' }}>Entrega estimada</p>
                              <p style={{ fontSize:'0.84rem', fontWeight:500, display:'flex', alignItems:'center', gap:5 }}>
                                <Calendar size={14} /> {new Date(r.fecha_entrega_estimada).toLocaleDateString('es-EC')}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Layout>
  );
};

export default MisReparaciones;
