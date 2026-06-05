// src/pages/Inventario.jsx
import React, { useState, useEffect } from 'react';
import { Plus, Boxes, ArrowUp, ArrowDown } from 'lucide-react';
import { inventarioService } from '../services/inventarioService';
import { productoService } from '../services/productoService';
import { formatDate } from '../utils/formatDate';
import Table from '../components/Table';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Button from '../components/Button';
import { usePagination } from '../hooks/usePagination';
import { validateRequired, validatePositiveNumber } from '../utils/validators';

const Inventario = () => {
  // Data lists
  const [movements, setMovements] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal / Adjustment state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({
    productoId: '',
    tipo: 'Entrada',
    cantidad: '',
    motivo: ''
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [generalError, setGeneralError] = useState('');

  // Filters state
  const [productFilter, setProductFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState(''); // '', Entrada, Salida

  const loadData = async () => {
    setLoading(true);
    try {
      const movs = await inventarioService.getMovimientos();
      const prods = await productoService.getProductos();
      setMovements(movs);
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleOpenAdjustment = () => {
    setForm({
      productoId: '',
      tipo: 'Entrada',
      cantidad: '',
      motivo: ''
    });
    setErrors({});
    setGeneralError('');
    setIsModalOpen(true);
  };

  const handleSaveAdjustment = async (e) => {
    e.preventDefault();
    setGeneralError('');

    // Validations
    const formErrors = {
      productoId: validateRequired(form.productoId, 'Producto'),
      tipo: validateRequired(form.tipo, 'Tipo de Movimiento'),
      cantidad: validatePositiveNumber(form.cantidad, 'Cantidad', false),
      motivo: validateRequired(form.motivo, 'Motive / Razón')
    };

    const activeErrors = Object.keys(formErrors).reduce((acc, key) => {
      if (formErrors[key]) acc[key] = formErrors[key];
      return acc;
    }, {});

    if (Object.keys(activeErrors).length > 0) {
      setErrors(activeErrors);
      return;
    }

    setSaving(true);
    try {
      await inventarioService.ajustarInventario(form);
      await loadData();
      setIsModalOpen(false);
    } catch (err) {
      setGeneralError(err.message || 'Error al realizar el ajuste.');
    } finally {
      setSaving(false);
    }
  };

  const getProductName = (prodId) => {
    const p = productos.find(x => x.id === prodId);
    return p ? p.nombre : 'Producto Eliminado';
  };

  const getProductCode = (prodId) => {
    const p = productos.find(x => x.id === prodId);
    return p ? p.codigo : '-';
  };

  // Filter movements
  const filtered = movements.filter(mov => {
    const matchesProduct = productFilter === '' || mov.productoId === productFilter;
    const matchesType = typeFilter === '' || mov.tipo === typeFilter;
    return matchesProduct && matchesType;
  });

  const pagination = usePagination(filtered, 8);

  const modalFooter = (
    <>
      <Button variant="secondary" onClick={() => setIsModalOpen(false)} disabled={saving}>
        Cancelar
      </Button>
      <Button variant="primary" onClick={handleSaveAdjustment} loading={saving} icon={Boxes}>
        Ajustar Stock
      </Button>
    </>
  );

  return (
    <div className="page-container animate-fade">
      <div className="page-header">
        <div>
          <h1 className="page-title">Kárdex y Movimientos de Inventario</h1>
          <p className="page-subtitle">Consulte el registro de auditoría de entradas, salidas y ajustes manuales realizados</p>
        </div>
        <Button variant="primary" size="sm" onClick={handleOpenAdjustment} icon={Plus}>
          Ajuste de Inventario
        </Button>
      </div>

      {/* Filters */}
      <div className="table-filters glass-panel" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
        <div className="filters-actions" style={{ width: '100%', justifyContent: 'flex-start' }}>
          {/* Product Filter */}
          <select
            className="filter-select"
            value={productFilter}
            onChange={(e) => setProductFilter(e.target.value)}
            style={{ minWidth: '250px' }}
          >
            <option value="">Filtrar por Producto (Todos)</option>
            {productos.map((prod) => (
              <option key={prod.id} value={prod.id}>
                {prod.nombre}
              </option>
            ))}
          </select>

          {/* Type Filter */}
          <select
            className="filter-select"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="">Todos los Movimientos</option>
            <option value="Entrada">Entradas</option>
            <option value="Salida">Salidas</option>
          </select>
        </div>
      </div>

      {/* Movements Table */}
      <Table
        headers={[
          { label: 'Fecha / Hora', style: { width: '180px' } },
          { label: 'Código', style: { width: '120px' } },
          { label: 'Producto' },
          { label: 'Tipo', style: { width: '120px', textAlign: 'center' } },
          { label: 'Cantidad', style: { width: '100px', textAlign: 'center' } },
          { label: 'Concepto / Motivo' }
        ]}
        items={pagination.currentItems}
        loading={loading}
        emptyMessage="No se registran movimientos en el inventario."
        renderRow={(mov) => {
          const isEntry = mov.tipo === 'Entrada';
          return (
            <tr key={mov.id}>
              <td style={{ color: 'var(--text-secondary)' }}>{formatDate(mov.fecha)}</td>
              <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{getProductCode(mov.productoId)}</td>
              <td style={{ fontWeight: 500 }}>{getProductName(mov.productoId)}</td>
              <td style={{ textAlign: 'center' }}>
                <span
                  className={`badge ${isEntry ? 'badge-success' : 'badge-danger'}`}
                  style={{ gap: '0.25rem' }}
                >
                  {isEntry ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                  {mov.tipo}
                </span>
              </td>
              <td style={{ textAlign: 'center', fontWeight: 600 }}>
                {isEntry ? '+' : '-'} {mov.cantidad} uds
              </td>
              <td style={{ color: 'var(--text-secondary)' }}>{mov.motivo}</td>
            </tr>
          );
        }}
      />

      <Pagination paginationHelper={pagination} />

      {/* Adjust Inventory Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Ajuste Manual de Existencias" footer={modalFooter}>
        {generalError && (
          <div
            style={{
              backgroundColor: 'var(--danger-light)',
              color: 'var(--danger-hover)',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.875rem',
              fontWeight: 500,
              marginBottom: '1.5rem',
              border: '1px solid rgba(244, 63, 94, 0.2)'
            }}
          >
            {generalError}
          </div>
        )}

        <form onSubmit={handleSaveAdjustment}>
          <Input
            label="Producto para Ajustar"
            name="productoId"
            type="select"
            value={form.productoId}
            onChange={handleChange}
            placeholder="Seleccione producto..."
            options={productos.filter(p => p.estado === 'Activo').map(p => ({ value: p.id, label: `[${p.codigo}] ${p.nombre} (Stock: ${p.stock})` }))}
            disabled={saving}
            required
          />

          <div className="form-row" style={{ marginTop: '0.5rem' }}>
            <Input
              label="Tipo de Movimiento"
              name="tipo"
              type="select"
              value={form.tipo}
              onChange={handleChange}
              options={[
                { value: 'Entrada', label: 'Incrementar Stock (Entrada)' },
                { value: 'Salida', label: 'Disminuir Stock (Salida)' }
              ]}
              disabled={saving}
              required
            />

            <Input
              label="Cantidad a Ajustar"
              name="cantidad"
              type="number"
              min="1"
              value={form.cantidad}
              onChange={handleChange}
              placeholder="Ej. 10"
              error={errors.cantidad}
              disabled={saving}
              required
            />
          </div>

          <Input
            label="Mapeo del Motivo / Explicación"
            name="motivo"
            type="textarea"
            value={form.motivo}
            onChange={handleChange}
            placeholder="Ej. Auditoría física de stock / Producto vencido / Ajuste de fin de mes..."
            error={errors.motivo}
            disabled={saving}
            required
          />
        </form>
      </Modal>
    </div>
  );
};

export default Inventario;
