// src/pages/Compras.jsx
import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Plus, Eye, Calendar, User, FileText } from 'lucide-react';
import { compraService } from '../services/compraService';
import { proveedorService } from '../services/proveedorService';
import { productoService } from '../services/productoService';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import Table from '../components/Table';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';
import Button from '../components/Button';
import { usePagination } from '../hooks/usePagination';

const Compras = () => {
  const [compras, setCompras] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);

  // Details Modal state
  const [selectedCompra, setSelectedCompra] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const cmp = await compraService.getCompras();
      const prov = await proveedorService.getProveedores();
      const prod = await productoService.getProductos();
      setCompras(cmp);
      setProveedores(prov);
      setProductos(prod);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const pagination = usePagination(compras, 8);

  const getProveedorName = (provId) => {
    const p = proveedores.find(x => x.id === provId);
    return p ? p.nombre : 'Proveedor Eliminado';
  };

  const getProductoName = (prodId) => {
    const p = productos.find(x => x.id === prodId);
    return p ? p.nombre : 'Producto Eliminado';
  };

  const handleOpenDetails = async (compra) => {
    try {
      const details = await compraService.getCompraById(compra.id);
      setSelectedCompra(details);
      setIsModalOpen(true);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="page-container animate-fade">
      <div className="page-header">
        <div>
          <h1 className="page-title">Historial de Compras</h1>
          <p className="page-subtitle">Consulte el registro de ingresos de mercadería y abastecimientos realizados</p>
        </div>
        <NavLink to="/compras/nueva" className="btn btn-primary btn-sm">
          <Plus size={16} /> Registrar Compra
        </NavLink>
      </div>

      {/* Table */}
      <Table
        headers={[
          { label: 'ID Transacción', style: { width: '120px' } },
          { label: 'Fecha de Registro', style: { width: '200px' } },
          { label: 'Proveedor' },
          { label: 'Total Facturado', style: { width: '150px', textAlign: 'right' } },
          { label: 'Acciones', style: { width: '100px', textAlign: 'center' } }
        ]}
        items={pagination.currentItems}
        loading={loading}
        emptyMessage="No se registran compras en el sistema."
        renderRow={(cmp) => (
          <tr key={cmp.id}>
            <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{cmp.id}</td>
            <td style={{ color: 'var(--text-secondary)' }}>{formatDate(cmp.fecha)}</td>
            <td style={{ fontWeight: 500 }}>{getProveedorName(cmp.proveedorId)}</td>
            <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--danger-hover)' }}>
              {formatCurrency(cmp.total)}
            </td>
            <td>
              <div className="table-actions" style={{ justifyContent: 'center' }}>
                <button
                  className="btn btn-secondary btn-icon"
                  onClick={() => handleOpenDetails(cmp)}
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
        title={`Detalle de Compra - ${selectedCompra?.id}`}
        footer={<Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cerrar</Button>}
        size="md"
      >
        {selectedCompra && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Meta Information */}
            <div
              className="glass-panel"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1rem',
                backgroundColor: 'var(--bg-primary)',
                padding: '1rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                <Calendar size={16} style={{ color: 'var(--primary)' }} />
                <div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>Fecha</div>
                  <strong style={{ color: 'var(--text-primary)' }}>{formatDate(selectedCompra.fecha)}</strong>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                <User size={16} style={{ color: 'var(--primary)' }} />
                <div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>Proveedor</div>
                  <strong style={{ color: 'var(--text-primary)' }}>{getProveedorName(selectedCompra.proveedorId)}</strong>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                <FileText size={16} style={{ color: 'var(--primary)' }} />
                <div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>Total Comprado</div>
                  <strong style={{ color: 'var(--danger-hover)' }}>{formatCurrency(selectedCompra.total)}</strong>
                </div>
              </div>
            </div>

            {/* Items list */}
            <div>
              <h4 style={{ fontSize: '0.9375rem', fontWeight: 600, marginBottom: '0.75rem', color: 'var(--text-primary)' }}>
                Productos Adquiridos
              </h4>
              <table className="table" style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-tertiary)' }}>
                    <th style={{ padding: '0.75rem 1rem' }}>Producto</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'center', width: '90px' }}>Cantidad</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'right', width: '110px' }}>Costo U.</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'right', width: '120px' }}>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedCompra.productos.map((item, idx) => (
                    <tr key={idx}>
                      <td style={{ padding: '0.75rem 1rem', fontWeight: 500 }}>{getProductoName(item.productoId)}</td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>{item.cantidad} uds</td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontFamily: 'monospace' }}>
                        {formatCurrency(item.costo)}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>
                        {formatCurrency(item.subtotal)}
                      </td>
                    </tr>
                  ))}
                  <tr style={{ backgroundColor: 'var(--bg-primary)', fontWeight: 700 }}>
                    <td colSpan={3} style={{ padding: '1rem', textAlign: 'right' }}>Total Factura:</td>
                    <td style={{ padding: '1rem', textAlign: 'right', color: 'var(--danger-hover)', fontSize: '1rem' }}>
                      {formatCurrency(selectedCompra.total)}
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

export default Compras;
