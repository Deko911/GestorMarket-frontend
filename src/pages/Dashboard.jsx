// src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Package, AlertTriangle, BadgeAlert, TrendingUp, ShoppingBag, ArrowUpRight, Plus, ShoppingCart } from 'lucide-react';
import { productoService } from '../services/productoService';
import { ventaService } from '../services/ventaService';
import { compraService } from '../services/compraService';
import { proveedorService } from '../services/proveedorService';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import Loader from '../components/Loader';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    totalProducts: 0,
    outOfStock: 0,
    lowStock: 0,
    salesToday: 0,
    recentActivity: []
  });

  useEffect(() => {
    const loadDashboardData = async () => {
      // Simulate small fetch latency
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const [products, sales, purchases, providers] = await Promise.all([
        productoService.getProductos().catch(() => []),
        ventaService.getVentas().catch(() => []),
        compraService.getCompras().catch(() => []),
        proveedorService.getProveedores().catch(() => [])
      ]);

      // Calculate metric variables
      const totalProducts = products.filter(p => p.estado === 'Activo').length;
      const outOfStock = products.filter(p => p.stock === 0 && p.estado === 'Activo').length;
      const lowStock = products.filter(p => p.stock > 0 && p.stock <= p.stockMinimo && p.estado === 'Activo').length;

      // Sales today calculation
      const todayStr = new Date().toDateString();
      const salesTodayVal = sales
        .filter(s => new Date(s.fecha).toDateString() === todayStr)
        .reduce((sum, s) => sum + s.total, 0);

      // Activity aggregation (merge sales and purchases)
      const formattedSales = sales.map(s => ({
        id: s.id,
        type: 'Venta',
        title: `Venta registrada - ${s.cliente}`,
        date: s.fecha,
        amount: s.total,
        style: 'success'
      }));

      const formattedPurchases = purchases.map(c => {
        const prov = providers.find(p => p.id === c.proveedorId);
        return {
          id: c.id,
          type: 'Compra',
          title: `Compra a - ${prov ? prov.nombre : 'Proveedor'}`,
          date: c.fecha,
          amount: c.total,
          style: 'danger'
        };
      });

      // Merge and sort by date descending, take top 5
      const recentActivity = [...formattedSales, ...formattedPurchases]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);

      setMetrics({
        totalProducts,
        outOfStock,
        lowStock,
        salesToday: salesTodayVal,
        recentActivity
      });
      setLoading(false);
    };

    loadDashboardData();
  }, []);

  if (loading) {
    return <Loader message="Cargando resumen del negocio..." />;
  }

  return (
    <div className="page-container animate-fade">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Resumen general de las operaciones de GESTORMARKET</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <NavLink to="/ventas/nueva" className="btn btn-success btn-sm">
            <ShoppingCart size={16} /> Nueva Venta
          </NavLink>
          <NavLink to="/productos" className="btn btn-primary btn-sm">
            <Plus size={16} /> Agregar Producto
          </NavLink>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid-cards">
        <div className="metric-card primary">
          <div className="metric-info">
            <span className="metric-label">Productos Activos</span>
            <span className="metric-value">{metrics.totalProducts}</span>
          </div>
          <div className="metric-icon-wrapper">
            <Package size={24} />
          </div>
        </div>

        <div className="metric-card danger">
          <div className="metric-info">
            <span className="metric-label">Productos Agotados</span>
            <span className="metric-value">{metrics.outOfStock}</span>
          </div>
          <div className="metric-icon-wrapper">
            <BadgeAlert size={24} />
          </div>
        </div>

        <div className="metric-card warning">
          <div className="metric-info">
            <span className="metric-label">Bajo Stock</span>
            <span className="metric-value">{metrics.lowStock}</span>
          </div>
          <div className="metric-icon-wrapper">
            <AlertTriangle size={24} />
          </div>
        </div>

        <div className="metric-card success">
          <div className="metric-info">
            <span className="metric-label">Ventas del Día</span>
            <span className="metric-value">{formatCurrency(metrics.salesToday)}</span>
          </div>
          <div className="metric-icon-wrapper">
            <TrendingUp size={24} />
          </div>
        </div>
      </div>

      {/* Dashboard content grid */}
      <div className="dashboard-grid">
        {/* Visual Charts Widget */}
        <div className="widget animate-fade">
          <div className="widget-header">
            <h2 className="widget-title">Historial Comparativo (CSS Bar Chart)</h2>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Últimos meses</span>
          </div>
          
          <div className="css-chart-container">
            {/* Hardcoded monthly data based on mock context */}
            <div className="chart-bar-row">
              <span className="chart-bar-label">Marzo</span>
              <div className="chart-bar-track">
                <div className="chart-bar-fill sales" style={{ width: '45%' }}></div>
              </div>
              <span className="chart-bar-value">{formatCurrency(1250000)}</span>
            </div>
            
            <div className="chart-bar-row">
              <span className="chart-bar-label">Abril</span>
              <div className="chart-bar-track">
                <div className="chart-bar-fill sales" style={{ width: '65%' }}></div>
              </div>
              <span className="chart-bar-value">{formatCurrency(1800000)}</span>
            </div>

            <div className="chart-bar-row">
              <span className="chart-bar-label">Mayo</span>
              <div className="chart-bar-track">
                <div className="chart-bar-fill sales" style={{ width: '85%' }}></div>
              </div>
              <span className="chart-bar-value">{formatCurrency(2450000)}</span>
            </div>

            <div className="chart-bar-row">
              <span className="chart-bar-label">Junio (Act.)</span>
              <div className="chart-bar-track">
                <div className="chart-bar-fill sales" style={{ width: '30%' }}></div>
              </div>
              <span className="chart-bar-value">{formatCurrency(metrics.salesToday + 17500)}</span>
            </div>
          </div>

          <div style={{ marginTop: '2.5rem', display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Proyección de ventas</span>
              <span style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--success-hover)' }}>+ 12.4%</span>
            </div>
            <NavLink to="/reportes" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem', fontWeight: 500 }}>
              Ver Reporte de Ventas <ArrowUpRight size={16} />
            </NavLink>
          </div>
        </div>

        {/* Recent activity widget */}
        <div className="widget animate-fade">
          <div className="widget-header">
            <h2 className="widget-title">Actividad Reciente</h2>
          </div>
          
          <div className="activity-list">
            {metrics.recentActivity.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 0', fontSize: '0.875rem' }}>
                No se registran actividades recientes en el sistema.
              </p>
            ) : (
              metrics.recentActivity.map((act) => (
                <div key={act.id} className="activity-item">
                  <div className={`activity-dot ${act.style}`} />
                  <div className="activity-details">
                    <span className="activity-text">{act.title}</span>
                    <span className="activity-time">{formatDate(act.date)}</span>
                  </div>
                  <span className={`activity-amount ${act.style === 'success' ? 'positive' : 'negative'}`}>
                    {act.style === 'success' ? '+' : '-'} {formatCurrency(act.amount)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
