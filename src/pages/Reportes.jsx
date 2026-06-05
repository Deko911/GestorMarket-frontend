// src/pages/Reportes.jsx
import React, { useState, useEffect } from 'react';
import { Calendar, TrendingUp, TrendingDown, DollarSign, Package, AlertTriangle, RefreshCw } from 'lucide-react';
import { reporteService } from '../services/reporteService';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDateYYYYMMDD } from '../utils/formatDate';
import Loader from '../components/Loader';
import Input from '../components/Input';
import Button from '../components/Button';

const Reportes = () => {
  const [activeTab, setActiveTab] = useState('ventas'); // ventas, compras, inventario

  // Filters state
  const [fechaInicio, setFechaInicio] = useState(() => {
    // Default to 30 days ago
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return formatDateYYYYMMDD(d);
  });
  const [fechaFin, setFechaFin] = useState(() => formatDateYYYYMMDD(new Date()));

  // Data states
  const [loading, setLoading] = useState(true);
  const [ventasData, setVentasData] = useState(null);
  const [comprasData, setComprasData] = useState(null);
  const [inventarioData, setInventarioData] = useState(null);

  const loadReportData = async () => {
    setLoading(true);
    try {
      const vData = await reporteService.getReporteVentas(fechaInicio, fechaFin);
      const cData = await reporteService.getReporteCompras(fechaInicio, fechaFin);
      const iData = await reporteService.getReporteInventario();
      
      setVentasData(vData);
      setComprasData(cData);
      setInventarioData(iData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReportData();
  }, [fechaInicio, fechaFin]);

  return (
    <div className="page-container animate-fade">
      <div className="page-header">
        <div>
          <h1 className="page-title">Módulo de Reportes</h1>
          <p className="page-subtitle">Visualice las estadísticas operativas, auditorías y rentabilidad comercial</p>
        </div>
      </div>

      {/* Date Filters Area */}
      <div className="table-filters glass-panel" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
        <div className="form-row" style={{ width: '100%', alignItems: 'flex-end' }}>
          <div>
            <Input
              label="Fecha Inicio"
              name="fechaInicio"
              type="date"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
              disabled={loading}
            />
          </div>
          <div>
            <Input
              label="Fecha Fin"
              name="fechaFin"
              type="date"
              value={fechaFin}
              onChange={(e) => setFechaFin(e.target.value)}
              disabled={loading}
            />
          </div>
          <div style={{ marginBottom: '1.25rem' }}>
            <Button variant="secondary" onClick={loadReportData} disabled={loading} icon={RefreshCw}>
              Actualizar
            </Button>
          </div>
        </div>
      </div>

      {/* Tab Selectors */}
      <div
        style={{
          display: 'flex',
          borderBottom: '1px solid var(--border-color)',
          marginBottom: '1.5rem',
          gap: '1rem'
        }}
      >
        <button
          style={{
            padding: '0.75rem 1.5rem',
            fontSize: '0.9375rem',
            fontWeight: 600,
            borderBottom: activeTab === 'ventas' ? '2px solid var(--primary)' : '2px solid transparent',
            color: activeTab === 'ventas' ? 'var(--primary)' : 'var(--text-secondary)',
            transition: 'all var(--transition-fast)'
          }}
          onClick={() => setActiveTab('ventas')}
        >
          Ventas del Periodo
        </button>

        <button
          style={{
            padding: '0.75rem 1.5rem',
            fontSize: '0.9375rem',
            fontWeight: 600,
            borderBottom: activeTab === 'compras' ? '2px solid var(--primary)' : '2px solid transparent',
            color: activeTab === 'compras' ? 'var(--primary)' : 'var(--text-secondary)',
            transition: 'all var(--transition-fast)'
          }}
          onClick={() => setActiveTab('compras')}
        >
          Compras del Periodo
        </button>

        <button
          style={{
            padding: '0.75rem 1.5rem',
            fontSize: '0.9375rem',
            fontWeight: 600,
            borderBottom: activeTab === 'inventario' ? '2px solid var(--primary)' : '2px solid transparent',
            color: activeTab === 'inventario' ? 'var(--primary)' : 'var(--text-secondary)',
            transition: 'all var(--transition-fast)'
          }}
          onClick={() => setActiveTab('inventario')}
        >
          Diagnóstico de Inventario
        </button>
      </div>

      {loading ? (
        <Loader message="Procesando estadísticas comerciales..." />
      ) : (
        <div className="animate-fade">
          
          {/* TAB 1: VENTAS */}
          {activeTab === 'ventas' && ventasData && (
            <div>
              <div className="grid-cards" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
                <div className="metric-card success">
                  <div className="metric-info">
                    <span className="metric-label">Ingresos Recaudados</span>
                    <span className="metric-value" style={{ color: 'var(--success-hover)' }}>
                      {formatCurrency(ventasData.totalVendido)}
                    </span>
                  </div>
                  <div className="metric-icon-wrapper">
                    <DollarSign size={24} />
                  </div>
                </div>

                <div className="metric-card primary">
                  <div className="metric-info">
                    <span className="metric-label">Transacciones (Ventas)</span>
                    <span className="metric-value">{ventasData.cantidadVentas}</span>
                  </div>
                  <div className="metric-icon-wrapper">
                    <TrendingUp size={24} />
                  </div>
                </div>
              </div>

              {/* Products Rankings */}
              <div className="glass-panel" style={{ marginTop: '1.5rem', padding: '0' }}>
                <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-color)' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    Ranking de Productos Más Vendidos
                  </h3>
                </div>

                <table className="table">
                  <thead>
                    <tr>
                      <th style={{ width: '80px', textAlign: 'center' }}>Rank</th>
                      <th>Producto</th>
                      <th style={{ width: '150px', textAlign: 'center' }}>Cantidad Vendida</th>
                      <th style={{ width: '180px', textAlign: 'right' }}>Total Recaudado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ventasData.productosMasVendidos.length === 0 ? (
                      <tr>
                        <td colSpan={4} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                          No se registraron ventas en el período seleccionado.
                        </td>
                      </tr>
                    ) : (
                      ventasData.productosMasVendidos.map((p, index) => (
                        <tr key={p.productoId}>
                          <td style={{ textAlign: 'center', fontWeight: 700, color: 'var(--text-secondary)' }}>
                            #{index + 1}
                          </td>
                          <td style={{ fontWeight: 600 }}>{p.nombre}</td>
                          <td style={{ textAlign: 'center' }}>{p.cantidad} uds</td>
                          <td style={{ textAlign: 'right', fontWeight: 600, color: 'var(--success-hover)' }}>
                            {formatCurrency(p.total)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: COMPRAS */}
          {activeTab === 'compras' && comprasData && (
            <div>
              <div className="grid-cards" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
                <div className="metric-card danger">
                  <div className="metric-info">
                    <span className="metric-label">Costo Total Adquisiciones</span>
                    <span className="metric-value" style={{ color: 'var(--danger-hover)' }}>
                      {formatCurrency(comprasData.totalComprado)}
                    </span>
                  </div>
                  <div className="metric-icon-wrapper">
                    <DollarSign size={24} />
                  </div>
                </div>

                <div className="metric-card primary">
                  <div className="metric-info">
                    <span className="metric-label">Transacciones (Compras)</span>
                    <span className="metric-value">{comprasData.cantidadCompras}</span>
                  </div>
                  <div className="metric-icon-wrapper">
                    <TrendingDown size={24} />
                  </div>
                </div>
              </div>

              {/* Supplier Rankings */}
              <div className="glass-panel" style={{ marginTop: '1.5rem', padding: '0' }}>
                <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-color)' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    Adquisiciones por Proveedor
                  </h3>
                </div>

                <table className="table">
                  <thead>
                    <tr>
                      <th style={{ width: '80px', textAlign: 'center' }}>Rank</th>
                      <th>Proveedor</th>
                      <th style={{ width: '220px', textAlign: 'right' }}>Total Facturado a Pagar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comprasData.comprasProveedores.length === 0 ? (
                      <tr>
                        <td colSpan={3} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                          No se registraron compras en el período seleccionado.
                        </td>
                      </tr>
                    ) : (
                      comprasData.comprasProveedores.map((p, index) => (
                        <tr key={p.proveedorId}>
                          <td style={{ textAlign: 'center', fontWeight: 700, color: 'var(--text-secondary)' }}>
                            #{index + 1}
                          </td>
                          <td style={{ fontWeight: 600 }}>{p.nombre}</td>
                          <td style={{ textAlign: 'right', fontWeight: 600, color: 'var(--danger-hover)' }}>
                            {formatCurrency(p.total)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: INVENTARIO */}
          {activeTab === 'inventario' && inventarioData && (
            <div>
              <div className="grid-cards" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
                <div className="metric-card primary">
                  <div className="metric-info">
                    <span className="metric-label">Valorización de Stock (Costo)</span>
                    <span className="metric-value">{formatCurrency(inventarioData.totalValorInventario)}</span>
                  </div>
                  <div className="metric-icon-wrapper">
                    <DollarSign size={24} />
                  </div>
                </div>

                <div className="metric-card info">
                  <div className="metric-info">
                    <span className="metric-label">Variedad de Productos Activos</span>
                    <span className="metric-value">{inventarioData.totalItems} ítems</span>
                  </div>
                  <div className="metric-icon-wrapper">
                    <Package size={24} />
                  </div>
                </div>
              </div>

              {/* Status Lists */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginTop: '1.5rem' }}>
                
                {/* Out and Low Stock lists */}
                <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                    Alertas de Existencias
                  </h3>

                  <div>
                    <h4 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--danger-hover)', display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                      <AlertTriangle size={16} /> Productos Agotados ({inventarioData.productosAgotados.length})
                    </h4>
                    {inventarioData.productosAgotados.length === 0 ? (
                      <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                        ¡Todo en orden! No hay productos con stock cero.
                      </p>
                    ) : (
                      <ul style={{ listStyle: 'none', paddingLeft: 0, marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        {inventarioData.productosAgotados.map(p => (
                          <li key={p.id} style={{ fontSize: '0.8125rem', display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--border-color)', paddingBottom: '0.25rem' }}>
                            <span>{p.nombre}</span>
                            <span style={{ fontWeight: 700, color: 'var(--danger-hover)' }}>Agotado</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div>
                    <h4 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--warning-hover)', display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                      <AlertTriangle size={16} /> Productos con Bajo Stock ({inventarioData.productosBajoStock.length})
                    </h4>
                    {inventarioData.productosBajoStock.length === 0 ? (
                      <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                        No hay productos con stock por debajo del mínimo de alerta.
                      </p>
                    ) : (
                      <ul style={{ listStyle: 'none', paddingLeft: 0, marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        {inventarioData.productosBajoStock.map(p => (
                          <li key={p.id} style={{ fontSize: '0.8125rem', display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--border-color)', paddingBottom: '0.25rem' }}>
                            <span>{p.nombre}</span>
                            <span style={{ fontWeight: 700, color: 'var(--warning-hover)' }}>{p.stock} uds (Mín: {p.stockMinimo})</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                {/* Dead stock / No movements */}
                <div className="glass-panel">
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '0.75rem' }}>
                    Productos Sin Movimientos Recientes
                  </h3>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                    Ítems activos registrados que no registran entradas ni salidas:
                  </p>
                  
                  {inventarioData.productosSinMovimiento.length === 0 ? (
                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', padding: '2rem 0', textAlign: 'center' }}>
                      Todos los productos han tenido movimientos de stock.
                    </p>
                  ) : (
                    <ul style={{ listStyle: 'none', paddingLeft: 0, display: 'flex', flexDirection: 'column', gap: '0.375rem', maxHeight: '300px', overflowY: 'auto' }}>
                      {inventarioData.productosSinMovimiento.map(p => (
                        <li key={p.id} style={{ fontSize: '0.8125rem', borderBottom: '1px dashed var(--border-color)', paddingBottom: '0.375rem', display: 'flex', justifyContent: 'space-between' }}>
                          <span>{p.nombre}</span>
                          <span style={{ color: 'var(--text-muted)' }}>Stock actual: {p.stock} uds</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
};

export default Reportes;
