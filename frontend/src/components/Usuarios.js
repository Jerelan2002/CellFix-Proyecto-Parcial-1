import React, { useState, useEffect, useMemo } from 'react';
import Layout from './Layout';
import { usuarioService } from '../utils/api';
import { Users, Pencil, Ban, ChevronsUpDown, ChevronUp, ChevronDown } from 'lucide-react';
import { useReactTable, getCoreRowModel, getSortedRowModel, flexRender } from '@tanstack/react-table';
import { motion, AnimatePresence } from 'framer-motion';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

const ROL_LABELS = { admin: 'Administrador', tecnico: 'Técnico', cliente: 'Cliente' };
const ROLES = ['admin', 'tecnico', 'cliente'];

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

const ModalUsuario = ({ usuario, onClose, onGuardar }) => {
  const [form, setForm] = useState(
    usuario || { nombre: '', apellido: '', email: '', password: '', telefono: '', rol: 'cliente' }
  );
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCargando(true);
    setError('');
    try {
      if (usuario?.id) {
        await usuarioService.actualizar(usuario.id, form);
      } else {
        if (!form.password) { setError('La contraseña es requerida'); setCargando(false); return; }
        await usuarioService.crear(form);
      }
      onGuardar();
    } catch (err) {
      setError(err.response?.data?.mensaje || 'Error al guardar usuario');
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
          <h3>{usuario?.id ? 'Editar Usuario' : 'Nuevo Usuario'}</h3>
          <button className="btn-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-danger">{error}</div>}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Nombre *</label>
                <input type="text" name="nombre" className="form-control" value={form.nombre} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Apellido *</label>
                <input type="text" name="apellido" className="form-control" value={form.apellido} onChange={handleChange} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input type="email" name="email" className="form-control" value={form.email} onChange={handleChange} required disabled={!!usuario?.id} />
            </div>
            {!usuario?.id && (
              <div className="form-group">
                <label className="form-label">Contraseña *</label>
                <input type="password" name="password" className="form-control" value={form.password} onChange={handleChange} />
              </div>
            )}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Teléfono</label>
                <input type="tel" name="telefono" className="form-control" value={form.telefono || ''} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Rol</label>
                <select name="rol" className="form-control" value={form.rol} onChange={handleChange}>
                  {ROLES.map(r => <option key={r} value={r}>{ROL_LABELS[r]}</option>)}
                </select>
              </div>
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

const SkeletonTabla = ({ cols = 7, filas = 6 }) => (
  <div style={{ padding: '12px 20px' }}>
    {[...Array(filas)].map((_, i) => (
      <div key={i} style={{ display: 'flex', gap: 20, marginBottom: 14, alignItems: 'center' }}>
        {[...Array(cols)].map((__, j) => (
          <Skeleton key={j} height={16} width={j === 0 ? 140 : j === cols - 1 ? 70 : 80 + (j % 3) * 20} />
        ))}
      </div>
    ))}
  </div>
);

const Usuarios = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtroRol, setFiltroRol] = useState('');
  const [modal, setModal] = useState(null);
  const [sorting, setSorting] = useState([]);

  useEffect(() => { cargarUsuarios(); }, [filtroRol]);

  const cargarUsuarios = async () => {
    setCargando(true);
    try {
      const params = {};
      if (filtroRol) params.rol = filtroRol;
      const { data } = await usuarioService.listar(params);
      setUsuarios(data.datos || []);
    } catch (error) {
      console.error(error);
    } finally {
      setCargando(false);
    }
  };

  const handleDesactivar = async (id) => {
    if (!window.confirm('¿Desactivar este usuario?')) return;
    try {
      await usuarioService.eliminar(id);
      cargarUsuarios();
    } catch {
      alert('Error al desactivar usuario');
    }
  };

  const columns = useMemo(() => [
    {
      id: 'nombre',
      header: 'Nombre',
      accessorFn: u => `${u.nombre} ${u.apellido}`,
      cell: ({ row }) => {
        const u = row.original;
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, flexShrink: 0 }}>
              {u.nombre[0]}{u.apellido[0]}
            </div>
            <span>{u.nombre} {u.apellido}</span>
          </div>
        );
      },
    },
    {
      accessorKey: 'email',
      header: 'Email',
      cell: info => <span style={{ fontSize: '0.85rem' }}>{info.getValue()}</span>,
    },
    {
      accessorKey: 'telefono',
      header: 'Teléfono',
      cell: info => <span style={{ fontSize: '0.85rem' }}>{info.getValue() || '-'}</span>,
    },
    {
      accessorKey: 'rol',
      header: 'Rol',
      cell: info => {
        const rol = info.getValue();
        return (
          <span className="badge" style={{ background: rol === 'admin' ? '#EBF5FB' : rol === 'tecnico' ? '#FEF9E7' : '#F3F4F6', color: rol === 'admin' ? '#1B6CA8' : rol === 'tecnico' ? '#D68910' : '#495057' }}>
            {ROL_LABELS[rol]}
          </span>
        );
      },
    },
    {
      accessorKey: 'activo',
      header: 'Estado',
      cell: info => (
        <span className="badge" style={{ background: info.getValue() ? '#D5F5E3' : '#FADBD8', color: info.getValue() ? '#1A7E42' : '#C0392B' }}>
          {info.getValue() ? 'Activo' : 'Inactivo'}
        </span>
      ),
    },
    {
      accessorKey: 'createdAt',
      header: 'Registro',
      cell: info => (
        <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          {new Date(info.getValue()).toLocaleDateString('es-EC')}
        </span>
      ),
    },
    {
      id: 'acciones',
      header: 'Acciones',
      enableSorting: false,
      cell: ({ row }) => {
        const u = row.original;
        return (
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="btn btn-outline btn-sm" onClick={() => setModal(u)}><Pencil size={14} /></button>
            {u.activo && (
              <button className="btn btn-danger btn-sm" onClick={() => handleDesactivar(u.id)}><Ban size={14} /></button>
            )}
          </div>
        );
      },
    },
  ], []);

  const table = useReactTable({
    data: usuarios,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <Layout titulo="Gestión de Usuarios">
      <AnimatePresence>
        {modal && (
          <ModalUsuario
            key="modal-usuario"
            usuario={modal === 'nuevo' ? null : modal}
            onClose={() => setModal(null)}
            onGuardar={() => { setModal(null); cargarUsuarios(); }}
          />
        )}
      </AnimatePresence>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20, alignItems: 'center' }}>
        <select className="form-control" value={filtroRol} onChange={(e) => setFiltroRol(e.target.value)} style={{ maxWidth: 200 }}>
          <option value="">Todos los roles</option>
          {ROLES.map(r => <option key={r} value={r}>{ROL_LABELS[r]}</option>)}
        </select>
        <div style={{ marginLeft: 'auto' }}>
          <button className="btn btn-primary" onClick={() => setModal('nuevo')}>+ Nuevo Usuario</button>
        </div>
      </div>

      <div className="card">
        {cargando ? (
          <SkeletonTabla cols={7} filas={6} />
        ) : usuarios.length === 0 ? (
          <div className="empty-state"><div className="icon"><Users size={32} /></div><p>No hay usuarios</p></div>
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

export default Usuarios;
