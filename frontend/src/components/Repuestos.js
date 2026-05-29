import React, { useState, useEffect, useMemo } from 'react';
import Layout from './Layout';
import { repuestoService } from '../utils/api';
import { AlertTriangle, Settings2, Pencil, Trash2, ChevronsUpDown, ChevronUp, ChevronDown } from 'lucide-react';
import { useReactTable, getCoreRowModel, getSortedRowModel, flexRender } from '@tanstack/react-table';
import { motion, AnimatePresence } from 'framer-motion';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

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

const ModalRepuesto = ({ repuesto, onClose, onGuardar }) => {
  const [form, setForm] = useState(repuesto || { nombre: '', descripcion: '', precio_unitario: '', stock: 0, marca_compatible: '' });
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCargando(true);
    setError('');
    try {
      if (repuesto?.id) {
        await repuestoService.actualizar(repuesto.id, form);
      } else {
        await repuestoService.crear(form);
      }
      onGuardar();
    } catch (err) {
      setError(err.response?.data?.mensaje || 'Error al guardar');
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
          <h3>{repuesto?.id ? 'Editar Repuesto' : 'Nuevo Repuesto'}</h3>
          <button className="btn-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-danger">{error}</div>}
            <div className="form-group">
              <label className="form-label">Nombre del Repuesto *</label>
              <input type="text" name="nombre" className="form-control" value={form.nombre} onChange={handleChange} required placeholder="Ej: Pantalla LCD Samsung A52" />
            </div>
            <div className="form-group">
              <label className="form-label">Descripción</label>
              <textarea name="descripcion" className="form-control" rows={2} value={form.descripcion || ''} onChange={handleChange} placeholder="Descripción del repuesto..." style={{ resize: 'vertical' }} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Precio Unitario ($) *</label>
                <input type="number" step="0.01" name="precio_unitario" className="form-control" value={form.precio_unitario} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Stock Disponible</label>
                <input type="number" name="stock" className="form-control" value={form.stock} onChange={handleChange} min="0" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Marca Compatible</label>
              <input type="text" name="marca_compatible" className="form-control" value={form.marca_compatible || ''} onChange={handleChange} placeholder="Ej: Samsung, iPhone, Xiaomi" />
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

const SkeletonTabla = ({ cols = 5, filas = 6 }) => (
  <div style={{ padding: '12px 20px' }}>
    {[...Array(filas)].map((_, i) => (
      <div key={i} style={{ display: 'flex', gap: 20, marginBottom: 14, alignItems: 'center' }}>
        {[...Array(cols)].map((__, j) => (
          <Skeleton key={j} height={16} width={j === 0 ? 180 : j === cols - 1 ? 70 : 90 + (j % 2) * 30} />
        ))}
      </div>
    ))}
  </div>
);

const Repuestos = () => {
  const [repuestos, setRepuestos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [modal, setModal] = useState(null);
  const [sorting, setSorting] = useState([]);

  useEffect(() => { cargarRepuestos(); }, []);

  const cargarRepuestos = async () => {
    setCargando(true);
    try {
      const { data } = await repuestoService.listar();
      setRepuestos(data.datos || []);
    } catch (error) {
      console.error(error);
    } finally {
      setCargando(false);
    }
  };

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Eliminar este repuesto?')) return;
    try {
      await repuestoService.eliminar(id);
      cargarRepuestos();
    } catch {
      alert('Error al eliminar repuesto');
    }
  };

  const filtrados = useMemo(() =>
    repuestos.filter(r =>
      !busqueda ||
      r.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      r.marca_compatible?.toLowerCase().includes(busqueda.toLowerCase())
    ),
    [repuestos, busqueda]
  );

  const stockBajo = repuestos.filter(r => r.stock <= 2).length;

  const columns = useMemo(() => [
    {
      id: 'nombre',
      header: 'Nombre',
      accessorKey: 'nombre',
      cell: ({ row }) => {
        const r = row.original;
        return (
          <div>
            <div style={{ fontWeight: 600 }}>{r.nombre}</div>
            {r.descripcion && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{r.descripcion}</div>}
          </div>
        );
      },
    },
    {
      accessorKey: 'marca_compatible',
      header: 'Marca Compatible',
      cell: info => info.getValue() || '-',
    },
    {
      accessorKey: 'precio_unitario',
      header: 'Precio Unit.',
      cell: info => (
        <span style={{ fontWeight: 600, color: 'var(--primary)' }}>
          ${parseFloat(info.getValue()).toFixed(2)}
        </span>
      ),
    },
    {
      accessorKey: 'stock',
      header: 'Stock',
      cell: info => {
        const stock = info.getValue();
        return (
          <span className="badge" style={{ background: stock <= 2 ? '#FADBD8' : stock <= 5 ? '#FDEBD0' : '#D5F5E3', color: stock <= 2 ? '#C0392B' : stock <= 5 ? '#CA6F1E' : '#1A7E42' }}>
            {stock} unid.
          </span>
        );
      },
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
            <button className="btn btn-danger btn-sm" onClick={() => handleEliminar(r.id)}><Trash2 size={14} /></button>
          </div>
        );
      },
    },
  ], []);

  const table = useReactTable({
    data: filtrados,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <Layout titulo="Inventario de Repuestos">
      <AnimatePresence>
        {modal && (
          <ModalRepuesto
            key="modal-repuesto"
            repuesto={modal === 'nuevo' ? null : modal}
            onClose={() => setModal(null)}
            onGuardar={() => { setModal(null); cargarRepuestos(); }}
          />
        )}
      </AnimatePresence>

      {stockBajo > 0 && (
        <div className="alert alert-danger" style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
          <AlertTriangle size={16} /> Hay {stockBajo} repuesto(s) con stock bajo (≤ 2 unidades). Considera reabastecerte.
        </div>
      )}

      <div style={{ display: 'flex', gap: 12, marginBottom: 20, alignItems: 'center' }}>
        <input
          type="text"
          className="form-control"
          placeholder="Buscar por nombre o marca compatible..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          style={{ maxWidth: 320 }}
        />
        <div style={{ marginLeft: 'auto' }}>
          <button className="btn btn-primary" onClick={() => setModal('nuevo')}>+ Nuevo Repuesto</button>
        </div>
      </div>

      <div className="card">
        {cargando ? (
          <SkeletonTabla cols={5} filas={6} />
        ) : filtrados.length === 0 ? (
          <div className="empty-state"><div className="icon"><Settings2 size={32} /></div><p>No hay repuestos registrados</p></div>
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

export default Repuestos;
