// src/pages/Ventas.jsx
import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Plus, Eye, Calendar, User, CreditCard } from 'lucide-react';
import { ventaService } from '../services/ventaService';
import { productoService } from '../services/productoService';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import Table from '../components/Table';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';
import Button from '../components/Button';
import { usePagination } from '../hooks/usePagination';

const Ventas = () => {
  const [ventas, setVentas] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);

  // Details Modal state
  const [selectedVenta, setSelectedVenta] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const vnts = await ventaService.getVentas();
      const prods = await productoService.getProductos();
      setVentas(vnts);
      setProductos(prods);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const pagination = usePagination(ventas, 8);

  const getProductoName = (prodId) => {
    const p = productos.find(x => x.id === prodId);
    return p ? p.nombre : 'Producto Eliminado';
  };

  const handleOpenDetails = async (venta) => {
    try {
      const details = await ventaService.getVentaById(venta.id);
      setSelectedVenta(details);
      setIsModalOpen(true);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="page-container animate-fade">
      <div className="page-header">
        <div>
          <h1 className="page-title">Historial de Ventas</h1>
          <p className="page-subtitle">Consulte las transacciones de salida de caja y facturación del negocio</p>
        </div>
        <NavLink to="/ventas/nueva" className="btn btn-success btn-sm">
          <Plus size={16} /> Nueva Venta (Caja)
        </NavLink>
      </div>

      {/* Table */}
      <Table
        headers={[
          { label: 'ID Transacción', style: { width: '120px' } },
          { label: 'Fecha / Hora', style: { width: '200px' } },
          { label: 'Cliente' },
          { label: 'Pago', style: { width: '140px' } },
          { label: 'Total Recaudado', style: { width: '150px', textAlign: 'right' } },
          { label: 'Acciones', style: { width: '100px', textAlign: 'center' } }
        ]}
        items={pagination.currentItems}
        loading={loading}
        emptyMessage="No se registran ventas en el sistema."
        renderRow={(vnt) => (
          <tr key={vnt.id}>
            <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{vnt.id}</td>
            <td style={{ color: 'var(--text-secondary)' }}>{formatDate(vnt.fecha)}</td>
            <td style={{ fontWeight: 500 }}>{vnt.cliente}</td>
            <td>
              <span className="badge badge-info" style={{ textTransform: 'none' }}>
                {vnt.metodoPago}
              </span>
            </td>
            <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--success-hover)' }}>
              {formatCurrency(vnt.total)}
            </td>
            <td>
              <div className="table-actions" style={{ justifyContent: 'center' }}>
                <button
                  className="btn btn-secondary btn-icon"
                  onClick={() => handleOpenDetails(vnt)}
                  title="Ver detalle"
                >
                  <Eye size={14} />
                </button>
              </div>
            </td>
          </tr>
        )}
      />

      <Pagination paginationHelper={pagination} />

      {/* Details Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`Detalle de Venta - ${selectedVenta?.id}`}
        footer={<Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cerrar</Button>}
        size="md"
      >
        {selectedVenta && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Meta Information */}
            <div
              className="glass-panel"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '1rem',
                backgroundColor: 'var(--bg-primary)',
                padding: '1rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                <Calendar size={16} style={{ color: 'var(--primary)' }} />
                <div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>Fecha</div>
                  <strong style={{ color: 'var(--text-primary)' }}>{formatDate(selectedVenta.fecha)}</strong>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                <User size={16} style={{ color: 'var(--primary)' }} />
                <div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>Cliente</div>
                  <strong style={{ color: 'var(--text-primary)' }}>{selectedVenta.cliente}</strong>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                <CreditCard size={16} style={{ color: 'var(--primary)' }} />
                <div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>Método Pago</div>
                  <strong style={{ color: 'var(--text-primary)' }}>{selectedVenta.metodoPago}</strong>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                <Eye size={16} style={{ color: 'var(--success-hover)' }} />
                <div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>Total Cobrado</div>
                  <strong style={{ color: 'var(--success-hover)' }}>{formatCurrency(selectedVenta.total)}</strong>
                </div>
              </div>
            </div>

            {/* Items list */}
            <div>
              <h4 style={{ fontSize: '0.9375rem', fontWeight: 600, marginBottom: '0.75rem', color: 'var(--text-primary)' }}>
                Detalle del Consumo
              </h4>
              <table className="table" style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-tertiary)' }}>
                    <th style={{ padding: '0.75rem 1rem' }}>Producto</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'center', width: '90px' }}>Cantidad</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'right', width: '110px' }}>P. Venta U.</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'right', width: '120px' }}>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedVenta.productos.map((item, idx) => (
                    <tr key={idx}>
                      <td style={{ padding: '0.75rem 1rem', fontWeight: 500 }}>{getProductoName(item.productoId)}</td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>{item.cantidad} uds</td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontFamily: 'monospace' }}>
                        {formatCurrency(item.precio)}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>
                        {formatCurrency(item.subtotal)}
                      </td>
                    </tr>
                  ))}
                  <tr style={{ backgroundColor: 'var(--bg-primary)', fontWeight: 700 }}>
                    <td colSpan={3} style={{ padding: '1rem', textAlign: 'right' }}>Total Venta:</td>
                    <td style={{ padding: '1rem', textAlign: 'right', color: 'var(--success-hover)', fontSize: '1rem' }}>
                      {formatCurrency(selectedVenta.total)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Ventas;
