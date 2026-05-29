import React, { useState, useEffect, useMemo } from 'react';
import Layout from './Layout';
import { reparacionService, usuarioService, equipoService } from '../utils/api';
import { useAuth } from '../utils/AuthContext';
import { CheckCircle, XCircle, Wrench, Pencil, Zap, Trash2, ChevronsUpDown, ChevronUp, ChevronDown } from 'lucide-react';
import { useReactTable, getCoreRowModel, getSortedRowModel, flexRender } from '@tanstack/react-table';
import { motion, AnimatePresence } from 'framer-motion';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

const ESTADO_LABELS = {
  recibido: 'Recibido', en_diagnostico: 'En Diagnóstico', esperando_repuesto: 'Esperando Repuesto',
  en_reparacion: 'En Reparación', reparado: 'Reparado', entregado: 'Entregado', no_reparable: 'No Reparable',
};

const ESTADOS = Object.keys(ESTADO_LABELS);

const modalOverlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95, y: -18 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 380, damping: 28 } },
  exit: { opacity: 0, scale: 0.95, y: -18, transition: { duration: 0.15 } },
};

const SortIcon = ({ column }) => {
  if (!column.getCanSort()) return null;
  const sorted = column.getIsSorted();
  if (sorted === 'asc') return <ChevronUp size={13} style={{ marginLeft: 4, opacity: 0.8 }} />;
  if (sorted === 'desc') return <ChevronDown size={13} style={{ marginLeft: 4, opacity: 0.8 }} />;
  return <ChevronsUpDown size={13} style={{ marginLeft: 4, opacity: 0.35 }} />;
};

const ModalReparacion = ({ reparacion, tecnicos, onClose, onGuardar }) => {
  const [form, setForm] = useState(
    reparacion || {
      equipo_id: '', tecnico_id: '', estado: 'recibido', diagnostico: '',
      solucion: '', costo_repuestos: 0, costo_mano_obra: 0, notas_internas: '',
      fecha_entrega_estimada: '',
    }
  );
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [busquedaEquipo, setBusquedaEquipo] = useState('');
  const [equipos, setEquipos] = useState([]);
  const [equipoSeleccionado, setEquipoSeleccionado] = useState(null);
  const [buscandoEquipo, setBuscandoEquipo] = useState(false);

  useEffect(() => {
    if (!reparacion?.id) cargarEquipos();
  }, []);

  const cargarEquipos = async (busqueda = '') => {
    setBuscandoEquipo(true);
    try {
      const params = busqueda.trim() ? { busqueda } : {};
      const res = await equipoService.listar(params);
      setEquipos(res.data.datos || []);
    } catch { setEquipos([]); } finally { setBuscandoEquipo(false); }
  };

  useEffect(() => {
    if (!busquedaEquipo.trim()) { cargarEquipos(); return; }
    const timeout = setTimeout(() => cargarEquipos(busquedaEquipo), 300);
    return () => clearTimeout(timeout);
  }, [busquedaEquipo]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reparacion?.id && !form.equipo_id) {
      setError('Debes seleccionar un equipo');
      return;
    }
    setCargando(true);
    setError('');
    try {
      if (reparacion?.id) {
        await reparacionService.actualizar(reparacion.id, form);
      } else {
        await reparacionService.crear(form);
      }
      onGuardar();
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.mensaje || 'Error al guardar');
    } finally {
      setCargando(false);
    }
  };

  return (
    <motion.div
      className="modal-overlay"
      variants={modalOverlayVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div className="modal" variants={modalVariants}>
        <div className="modal-header">
          <h3>{reparacion?.id ? `Editar ${reparacion.codigo}` : 'Nueva Reparación'}</h3>
          <button className="btn-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-danger">{error}</div>}
            {!reparacion?.id && (
              <div className="form-group">
                <label className="form-label">Equipo *</label>
                {equipoSeleccionado ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--surface-2)' }}>
                    <div style={{ flex: 1 }}>
                      <strong>{equipoSeleccionado.marca} {equipoSeleccionado.modelo}</strong>
                      {equipoSeleccionado.imei && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}> — IMEI: {equipoSeleccionado.imei}</span>}
                      <br />
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Cliente: {equipoSeleccionado.cliente?.usuario?.nombre} {equipoSeleccionado.cliente?.usuario?.apellido}
                      </span>
                    </div>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEquipoSeleccionado(null); setForm({ ...form, equipo_id: '' }); setBusquedaEquipo(''); }}>
                      Cambiar
                    </button>
                  </div>
                ) : (
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Filtrar por marca o modelo..."
                      value={busquedaEquipo}
                      onChange={(e) => setBusquedaEquipo(e.target.value)}
                      autoComplete="off"
                    />
                    {buscandoEquipo && <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>Cargando equipos...</p>}
                    {equipos.length > 0 && (
                      <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 100, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', maxHeight: 200, overflowY: 'auto' }}>
                        {equipos.map(eq => (
                          <div
                            key={eq.id}
                            style={{ padding: '8px 12px', cursor: 'pointer', borderBottom: '1px solid var(--border)' }}
                            onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                            onMouseLeave={e => e.currentTarget.style.background = ''}
                            onClick={() => { setEquipoSeleccionado(eq); setForm({ ...form, equipo_id: eq.id }); setEquipos([]); setBusquedaEquipo(''); }}
                          >
                            <strong>{eq.marca} {eq.modelo}</strong>
                            {eq.imei && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}> — {eq.imei}</span>}
                            <br />
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              {eq.cliente?.usuario?.nombre} {eq.cliente?.usuario?.apellido}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                    {!buscandoEquipo && equipos.length === 0 && (
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>No se encontraron equipos</p>
                    )}
                  </div>
                )}
                {!equipoSeleccionado && <p style={{ fontSize: '0.75rem', color: 'var(--danger, #e74c3c)', marginTop: 4 }}>{form.equipo_id ? '' : 'Selecciona un equipo de la lista'}</p>}
              </div>
            )}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Estado</label>
                <select name="estado" className="form-control" value={form.estado} onChange={handleChange}>
                  {ESTADOS.map(e => <option key={e} value={e}>{ESTADO_LABELS[e]}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Técnico Asignado</label>
                <select name="tecnico_id" className="form-control" value={form.tecnico_id || ''} onChange={handleChange}>
                  <option value="">Sin asignar</option>
                  {tecnicos.map(t => (
                    <option key={t.id} value={t.id}>{t.nombre} {t.apellido}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Diagnóstico</label>
              <textarea name="diagnostico" className="form-control" rows={3} value={form.diagnostico || ''} onChange={handleChange} placeholder="Describe el problema diagnosticado..." style={{ resize: 'vertical' }} />
            </div>
            <div className="form-group">
              <label className="form-label">Solución Aplicada</label>
              <textarea name="solucion" className="form-control" rows={2} value={form.solucion || ''} onChange={handleChange} placeholder="Describe la solución..." style={{ resize: 'vertical' }} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Costo Repuestos ($)</label>
                <input type="number" step="0.01" name="costo_repuestos" className="form-control" value={form.costo_repuestos} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Mano de Obra ($)</label>
                <input type="number" step="0.01" name="costo_mano_obra" className="form-control" value={form.costo_mano_obra} onChange={handleChange} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Entrega Estimada</label>
                <input type="date" name="fecha_entrega_estimada" className="form-control" value={form.fecha_entrega_estimada ? form.fecha_entrega_estimada.substring(0, 10) : ''} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Costo Total</label>
                <input type="text" className="form-control" value={`$${(parseFloat(form.costo_repuestos || 0) + parseFloat(form.costo_mano_obra || 0)).toFixed(2)}`} readOnly style={{ background: 'var(--surface-2)', fontWeight: 700 }} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Notas Internas</label>
              <textarea name="notas_internas" className="form-control" rows={2} value={form.notas_internas || ''} onChange={handleChange} placeholder="Notas para uso interno..." style={{ resize: 'vertical' }} />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={cargando}>
              {cargando ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

const ModalAccionRapida = ({ reparacion, onClose, onGuardar }) => {
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const aplicar = async (nuevoEstado) => {
    setCargando(true);
    setError('');
    try {
      await reparacionService.actualizar(reparacion.id, { estado: nuevoEstado });
      onGuardar();
    } catch {
      setError('Error al actualizar el estado');
      setCargando(false);
    }
  };

  return (
    <motion.div
      className="modal-overlay"
      variants={modalOverlayVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div className="modal" style={{ maxWidth: 360 }} variants={modalVariants}>
        <div className="modal-header">
          <h3 style={{ fontSize: '1rem' }}>Acción Rápida</h3>
          <button className="btn-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body" style={{ paddingBottom: 8 }}>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 4 }}>
            <strong>{reparacion.codigo}</strong> — {reparacion.equipo?.marca} {reparacion.equipo?.modelo}
          </p>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 20 }}>
            Estado actual: <span className={`badge badge-${reparacion.estado}`}>{ESTADO_LABELS[reparacion.estado]}</span>
          </p>
          {error && <div className="alert alert-danger" style={{ marginBottom: 12 }}>{error}</div>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button
              className="btn btn-primary"
              disabled={cargando || reparacion.estado === 'reparado'}
              onClick={() => aplicar('reparado')}
              style={{ justifyContent: 'center', display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <CheckCircle size={15} /> Reparación Completa
            </button>
            <button
              className="btn btn-danger"
              disabled={cargando || reparacion.estado === 'no_reparable'}
              onClick={() => aplicar('no_reparable')}
              style={{ justifyContent: 'center', display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <XCircle size={15} /> Cancelar Reparación
            </button>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onClose}>Cerrar</button>
        </div>
      </motion.div>
    </motion.div>
  );
};

const SkeletonTabla = ({ cols = 8, filas = 6 }) => (
  <div style={{ padding: '12px 20px' }}>
    {[...Array(filas)].map((_, i) => (
      <div key={i} style={{ display: 'flex', gap: 20, marginBottom: 14, alignItems: 'center' }}>
        {[...Array(cols)].map((__, j) => (
          <Skeleton key={j} height={16} width={j === cols - 1 ? 80 : 70 + (j % 3) * 30} />
        ))}
      </div>
    ))}
  </div>
);

const Reparaciones = () => {
  const [reparaciones, setReparaciones] = useState([]);
  const [tecnicos, setTecnicos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [modal, setModal] = useState(null);
  const [accionRapida, setAccionRapida] = useState(null);
  const [sorting, setSorting] = useState([]);
  const { esAdmin } = useAuth();

  useEffect(() => {
    cargarDatos();
  }, [filtroEstado]);

  const cargarDatos = async () => {
    setCargando(true);
    try {
      const params = {};
      if (filtroEstado) params.estado = filtroEstado;
      const [repRes, tecRes] = await Promise.all([
        reparacionService.listar(params),
        esAdmin() ? usuarioService.listar({ rol: 'tecnico' }) : Promise.resolve({ data: { datos: [] } }),
      ]);
      setReparaciones(repRes.data.datos || []);
      setTecnicos(tecRes.data.datos || []);
    } catch (error) {
      console.error(error);
    } finally {
      setCargando(false);
    }
  };

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Eliminar esta reparación? Esta acción no se puede deshacer.')) return;
    try {
      await reparacionService.eliminar(id);
      cargarDatos();
    } catch {
      alert('Error al eliminar');
    }
  };

  const filtradas = useMemo(() =>
    reparaciones.filter(r =>
      !busqueda ||
      r.codigo?.toLowerCase().includes(busqueda.toLowerCase()) ||
      r.equipo?.marca?.toLowerCase().includes(busqueda.toLowerCase()) ||
      r.equipo?.modelo?.toLowerCase().includes(busqueda.toLowerCase())
    ),
    [reparaciones, busqueda]
  );

  const columns = useMemo(() => [
    {
      accessorKey: 'codigo',
      header: 'Código',
      cell: info => <strong>{info.getValue()}</strong>,
    },
    {
      id: 'equipo',
      header: 'Equipo',
      accessorFn: r => `${r.equipo?.marca ?? ''} ${r.equipo?.modelo ?? ''}`.trim(),
    },
    {
      id: 'cliente',
      header: 'Cliente',
      accessorFn: r => r.equipo?.cliente?.usuario
        ? `${r.equipo.cliente.usuario.nombre} ${r.equipo.cliente.usuario.apellido}`
        : '',
      cell: info => info.getValue() || '-',
    },
    {
      id: 'tecnico',
      header: 'Técnico',
      accessorFn: r => r.tecnico ? `${r.tecnico.nombre} ${r.tecnico.apellido}` : '',
      cell: info => info.getValue() || <span style={{ color: 'var(--text-muted)' }}>Sin asignar</span>,
    },
    {
      accessorKey: 'estado',
      header: 'Estado',
      cell: info => <span className={`badge badge-${info.getValue()}`}>{ESTADO_LABELS[info.getValue()]}</span>,
    },
    {
      accessorKey: 'fecha_ingreso',
      header: 'Ingreso',
      cell: info => (
        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          {new Date(info.getValue()).toLocaleDateString('es-EC')}
        </span>
      ),
    },
    {
      accessorKey: 'costo_total',
      header: 'Total',
      cell: info => <span style={{ fontWeight: 600 }}>${parseFloat(info.getValue() || 0).toFixed(2)}</span>,
    },
    {
      id: 'acciones',
      header: 'Acciones',
      enableSorting: false,
      cell: ({ row }) => {
        const r = row.original;
        return (
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="btn btn-outline btn-sm" onClick={() => setModal(r)}><Pencil size={14} /></button>
            <button
              className="btn btn-outline btn-sm"
              title="Acción rápida"
              onClick={() => setAccionRapida(r)}
              style={{ color: 'var(--primary)' }}
            >
              <Zap size={14} />
            </button>
            {esAdmin() && (
              <button className="btn btn-danger btn-sm" onClick={() => handleEliminar(r.id)}><Trash2 size={14} /></button>
            )}
          </div>
        );
      },
    },
  ], []);

  const table = useReactTable({
    data: filtradas,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <Layout titulo="Gestión de Reparaciones">
      <AnimatePresence>
        {modal && (
          <ModalReparacion
            key="modal-rep"
            reparacion={modal === 'nuevo' ? null : modal}
            tecnicos={tecnicos}
            onClose={() => setModal(null)}
            onGuardar={() => { setModal(null); cargarDatos(); }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {accionRapida && (
          <ModalAccionRapida
            key="modal-accion"
            reparacion={accionRapida}
            onClose={() => setAccionRapida(null)}
            onGuardar={() => { setAccionRapida(null); cargarDatos(); }}
          />
        )}
      </AnimatePresence>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          type="text"
          className="form-control"
          placeholder="Buscar por código, marca o modelo..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          style={{ maxWidth: 280 }}
        />
        <select className="form-control" value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)} style={{ maxWidth: 200 }}>
          <option value="">Todos los estados</option>
          {ESTADOS.map(e => <option key={e} value={e}>{ESTADO_LABELS[e]}</option>)}
        </select>
        <div style={{ marginLeft: 'auto' }}>
          <button className="btn btn-primary" onClick={() => setModal('nuevo')}>
            + Nueva Reparación
          </button>
        </div>
      </div>

      <div className="card">
        {cargando ? (
          <SkeletonTabla cols={8} filas={6} />
        ) : filtradas.length === 0 ? (
          <div className="empty-state">
            <div className="icon"><Wrench size={32} /></div>
            <p>No hay reparaciones que mostrar</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                {table.getHeaderGroups().map(headerGroup => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map(header => (
                      <th
                        key={header.id}
                        onClick={header.column.getToggleSortingHandler()}
                        style={{ cursor: header.column.getCanSort() ? 'pointer' : 'default', userSelect: 'none', whiteSpace: 'nowrap' }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          <SortIcon column={header.column} />
                        </span>
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody>
                {table.getRowModel().rows.map(row => (
                  <tr key={row.id}>
                    {row.getVisibleCells().map(cell => (
                      <td key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Reparaciones;
