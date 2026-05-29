import React, { useState, useEffect } from 'react';
import Layout from './Layout';
import { reparacionService } from '../utils/api';
import { ClipboardList, Settings, CheckCircle, DollarSign, Wrench } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { motion } from 'framer-motion';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

const ESTADOS = ['recibido', 'en_diagnostico', 'esperando_repuesto', 'en_reparacion', 'reparado', 'entregado', 'no_reparable'];

const ESTADO_LABELS = {
  recibido: 'Recibido',
  en_diagnostico: 'En Diagnóstico',
  esperando_repuesto: 'Esp. Repuesto',
  en_reparacion: 'En Reparación',
  reparado: 'Reparado',
  entregado: 'Entregado',
  no_reparable: 'No Reparable',
};

const ESTADO_COLORS = {
  recibido: '#6c757d',
  en_diagnostico: '#0d6efd',
  esperando_repuesto: '#fd7e14',
  en_reparacion: '#0dcaf0',
  reparado: '#198754',
  entregado: '#20c997',
  no_reparable: '#dc3545',
};

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 320, damping: 26 } },
};

const Dashboard = () => {
  const [reparaciones, setReparaciones] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const { data } = await reparacionService.listar();
      setReparaciones(data.datos || []);
    } catch (error) {
      console.error('Error cargando dashboard:', error);
    } finally {
      setCargando(false);
    }
  };

  const countPorEstado = (estado) => reparaciones.filter(r => r.estado === estado).length;
  const total = reparaciones.length;
  const activas = reparaciones.filter(r => !['entregado', 'no_reparable'].includes(r.estado)).length;
  const listas = countPorEstado('reparado');
  const ingresos = reparaciones.reduce((sum, r) => sum + parseFloat(r.costo_total || 0), 0);
  const recientes = [...reparaciones].slice(0, 8);

  const chartData = ESTADOS.map(estado => ({
    name: ESTADO_LABELS[estado],
    value: countPorEstado(estado),
    color: ESTADO_COLORS[estado],
  }));

  return (
    <Layout titulo="Dashboard">
      {cargando ? (
        <>
          <div className="stats-grid" style={{ marginBottom: 24 }}>
            {[...Array(4)].map((_, i) => (
              <div key={i} className="stat-card">
                <Skeleton circle width={44} height={44} />
                <div style={{ flex: 1 }}>
                  <Skeleton width={60} height={26} style={{ marginBottom: 6 }} />
                  <Skeleton width={110} height={13} />
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div className="card" style={{ padding: 20 }}>
              <Skeleton width={180} height={18} style={{ marginBottom: 16 }} />
              <Skeleton height={220} />
            </div>
            <div className="card" style={{ padding: 20 }}>
              <Skeleton width={160} height={18} style={{ marginBottom: 16 }} />
              {[...Array(6)].map((_, i) => <Skeleton key={i} height={44} style={{ marginBottom: 6 }} />)}
            </div>
          </div>
        </>
      ) : (
        <>
          <motion.div
            className="stats-grid"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div className="stat-card" variants={itemVariants}>
              <div className="stat-icon blue"><ClipboardList size={22} /></div>
              <div>
                <div className="stat-value">{total}</div>
                <div className="stat-label">Total Reparaciones</div>
              </div>
            </motion.div>
            <motion.div className="stat-card" variants={itemVariants}>
              <div className="stat-icon orange"><Settings size={22} /></div>
              <div>
                <div className="stat-value">{activas}</div>
                <div className="stat-label">En Proceso</div>
              </div>
            </motion.div>
            <motion.div className="stat-card" variants={itemVariants}>
              <div className="stat-icon green"><CheckCircle size={22} /></div>
              <div>
                <div className="stat-value">{listas}</div>
                <div className="stat-label">Listas para Entregar</div>
              </div>
            </motion.div>
            <motion.div className="stat-card" variants={itemVariants}>
              <div className="stat-icon yellow"><DollarSign size={22} /></div>
              <div>
                <div className="stat-value">${ingresos.toFixed(0)}</div>
                <div className="stat-label">Ingresos Totales</div>
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28, duration: 0.4 }}
          >
            <div className="card">
              <div className="card-header">
                <h3>Estado de Reparaciones</h3>
              </div>
              <div className="card-body" style={{ paddingTop: 8 }}>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={chartData} margin={{ top: 4, right: 8, left: -20, bottom: 64 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
                      angle={-35}
                      textAnchor="end"
                      interval={0}
                    />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                    <Tooltip
                      contentStyle={{
                        background: 'var(--surface)',
                        border: '1px solid var(--border)',
                        borderRadius: 8,
                        fontSize: '0.82rem',
                      }}
                      cursor={{ fill: 'rgba(0,0,0,0.04)' }}
                      formatter={(value) => [value, 'Reparaciones']}
                    />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3>Últimas Reparaciones</h3>
              </div>
              <div style={{ overflowY: 'auto', maxHeight: 320 }}>
                {recientes.length === 0 ? (
                  <div className="empty-state">
                    <div className="icon"><Wrench size={32} /></div>
                    <p>Sin reparaciones registradas</p>
                  </div>
                ) : (
                  recientes.map((r, i) => (
                    <motion.div
                      key={r.id}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + i * 0.05 }}
                      style={{
                        padding: '12px 20px',
                        borderBottom: '1px solid var(--border)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <div>
                        <p style={{ fontWeight: 600, fontSize: '0.85rem' }}>{r.codigo}</p>
                        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {r.equipo?.marca} {r.equipo?.modelo}
                        </p>
                      </div>
                      <span className={`badge badge-${r.estado}`}>{ESTADO_LABELS[r.estado]}</span>
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </Layout>
  );
};

export default Dashboard;
