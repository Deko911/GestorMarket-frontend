// src/pages/EditarProducto.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { productoService } from '../services/productoService';
import { categoriaService } from '../services/categoriaService';
import { proveedorService } from '../services/proveedorService';
import Input from '../components/Input';
import Button from '../components/Button';
import Loader from '../components/Loader';
import { validateRequired, validatePositiveNumber } from '../utils/validators';

const EditarProducto = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  // Loading states
  const [loading, setLoading] = useState(true);
  const [loadingOptions, setLoadingOptions] = useState(true);

  // Options states
  const [categorias, setCategorias] = useState([]);
  const [proveedores, setProveedores] = useState([]);

  // Form states
  const [form, setForm] = useState({
    codigo: '',
    nombre: '',
    categoriaId: '',
    precioCosto: '',
    precioVenta: '',
    stock: '',
    stockMinimo: '',
    estado: '',
    proveedorId: ''
  });

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [generalError, setGeneralError] = useState('');

  // Fetch product data and selectors
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const cats = await categoriaService.getCategorias();
        const provs = await proveedorService.getProveedores();
        setCategorias(cats.map(c => ({ value: c.id, label: c.nombre })));
        setProveedores(provs.map(p => ({ value: p.id, label: p.nombre })));
        setLoadingOptions(false);
      } catch (err) {
        console.error(err);
      }
    };

    const fetchProduct = async () => {
      try {
        const prod = await productoService.getProductoById(id);
        setForm({
          codigo: prod.codigo,
          nombre: prod.nombre,
          categoriaId: prod.categoriaId,
          precioCosto: String(prod.precioCosto),
          precioVenta: String(prod.precioVenta),
          stock: String(prod.stock),
          stockMinimo: String(prod.stockMinimo),
          estado: prod.estado,
          proveedorId: prod.proveedorId
        });
      } catch (err) {
        setGeneralError(err.message || 'Error al cargar el producto.');
      } finally {
        setLoading(false);
      }
    };

    fetchOptions().then(fetchProduct);
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError('');

    // Validations
    const formErrors = {
      codigo: validateRequired(form.codigo, 'Código'),
      nombre: validateRequired(form.nombre, 'Nombre'),
      categoriaId: validateRequired(form.categoriaId, 'Categoría'),
      precioCosto: validatePositiveNumber(form.precioCosto, 'Precio Costo', false),
      precioVenta: validatePositiveNumber(form.precioVenta, 'Precio Venta', false),
      stock: validatePositiveNumber(form.stock, 'Stock', true),
      stockMinimo: validatePositiveNumber(form.stockMinimo, 'Stock Mínimo', true),
      proveedorId: validateRequired(form.proveedorId, 'Proveedor')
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
      await productoService.updateProducto(id, form);
      navigate('/productos');
    } catch (err) {
      setGeneralError(err.message || 'Error al guardar el producto.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader message="Cargando información del producto..." />;
  }

  return (
    <div className="page-container animate-fade">
      <div className="page-header">
        <div>
          <button onClick={() => navigate('/productos')} className="btn btn-secondary btn-sm" style={{ marginBottom: '1rem' }}>
            <ArrowLeft size={16} /> Volver al catálogo
          </button>
          <h1 className="page-title">Editar Producto</h1>
          <p className="page-subtitle">Modifique los datos y existencias del producto en catálogo</p>
        </div>
      </div>

      <div className="glass-panel" style={{ maxWidth: '800px', margin: '0 auto' }}>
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

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <Input
              label="Código de barras"
              name="codigo"
              value={form.codigo}
              onChange={handleChange}
              placeholder="Ej. 7501001"
              error={errors.codigo}
              disabled={saving}
              required
            />

            <Input
              label="Nombre del Producto"
              name="nombre"
              value={form.nombre}
              onChange={handleChange}
              placeholder="Ej. Arroz Extra 1kg"
              error={errors.nombre}
              disabled={saving}
              required
            />
          </div>

          <div className="form-row" style={{ marginTop: '1rem' }}>
            <Input
              label="Categoría"
              name="categoriaId"
              type="select"
              value={form.categoriaId}
              onChange={handleChange}
              placeholder="Seleccionar categoría"
              options={categorias}
              error={errors.categoriaId}
              disabled={saving || loadingOptions}
              required
            />

            <Input
              label="Proveedor Sugerido"
              name="proveedorId"
              type="select"
              value={form.proveedorId}
              onChange={handleChange}
              placeholder="Seleccionar proveedor"
              options={proveedores}
              error={errors.proveedorId}
              disabled={saving || loadingOptions}
              required
            />
          </div>

          <div className="form-row" style={{ marginTop: '1rem' }}>
            <Input
              label="Precio Costo ($)"
              name="precioCosto"
              type="number"
              step="0.01"
              value={form.precioCosto}
              onChange={handleChange}
              placeholder="Ej. 1.20"
              error={errors.precioCosto}
              disabled={saving}
              required
            />

            <Input
              label="Precio Venta ($)"
              name="precioVenta"
              type="number"
              step="0.01"
              value={form.precioVenta}
              onChange={handleChange}
              placeholder="Ej. 1.80"
              error={errors.precioVenta}
              disabled={saving}
              required
            />
          </div>

          <div className="form-row" style={{ marginTop: '1rem' }}>
            <Input
              label="Stock Disponible"
              name="stock"
              type="number"
              value={form.stock}
              onChange={handleChange}
              placeholder="Ej. 100"
              error={errors.stock}
              disabled={saving}
              required
            />

            <Input
              label="Stock Mínimo (Alerta)"
              name="stockMinimo"
              type="number"
              value={form.stockMinimo}
              onChange={handleChange}
              placeholder="Ej. 10"
              error={errors.stockMinimo}
              disabled={saving}
              required
            />
          </div>

          <div style={{ marginTop: '1rem', width: '50%', paddingRight: '0.5rem' }}>
            <Input
              label="Estado"
              name="estado"
              type="select"
              value={form.estado}
              onChange={handleChange}
              options={[
                { value: 'Activo', label: 'Activo' },
                { value: 'Inactivo', label: 'Inactivo' }
              ]}
              disabled={saving}
            />
          </div>

          <div
            style={{
              marginTop: '2rem',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '1rem',
              borderTop: '1px solid var(--border-color)',
              paddingTop: '1.5rem'
            }}
          >
            <Button variant="secondary" onClick={() => navigate('/productos')} disabled={saving}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" loading={saving} icon={Save}>
              Guardar Cambios
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditarProducto;
