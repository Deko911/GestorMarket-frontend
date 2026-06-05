// src/pages/NuevaCompra.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { compraService } from '../services/compraService';
import { proveedorService } from '../services/proveedorService';
import { productoService } from '../services/productoService';
import { formatCurrency } from '../utils/formatCurrency';
import Input from '../components/Input';
import Button from '../components/Button';

const NuevaCompra = () => {
  const navigate = useNavigate();

  // Selector lists
  const [proveedores, setProveedores] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [selectedProveedor, setSelectedProveedor] = useState('');
  const [cart, setCart] = useState([]); // array of { productoId, nombre, cantidad, costo, subtotal }

  // Temp item input state
  const [selectedProductIndex, setSelectedProductIndex] = useState('');
  const [tempCantidad, setTempCantidad] = useState('1');
  const [tempCosto, setTempCosto] = useState('');

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const provs = await proveedorService.getProveedores();
        const prods = await productoService.getProductos();
        setProveedores(provs);
        // Only active products
        setProductos(prods.filter(p => p.estado === 'Activo'));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Update cost when product is selected in temp input
  const handleProductSelectChange = (e) => {
    const idxStr = e.target.value;
    setSelectedProductIndex(idxStr);
    
    if (idxStr !== '') {
      const prod = productos[parseInt(idxStr)];
      if (prod) {
        setTempCosto(String(prod.precioCosto));
      }
    } else {
      setTempCosto('');
    }
  };

  const handleAddToCart = () => {
    setErrorMsg('');
    if (selectedProductIndex === '') {
      setErrorMsg('Debe seleccionar un producto.');
      return;
    }

    const prod = productos[parseInt(selectedProductIndex)];
    const qty = parseInt(tempCantidad) || 0;
    const cost = parseFloat(tempCosto) || 0;

    if (qty <= 0) {
      setErrorMsg('La cantidad debe ser mayor a 0.');
      return;
    }
    if (cost <= 0) {
      setErrorMsg('El costo debe ser mayor a 0.');
      return;
    }

    // Check if product already exists in cart
    const existingIndex = cart.findIndex(item => item.productoId === prod.id);

    if (existingIndex !== -1) {
      const updatedCart = [...cart];
      const newQty = updatedCart[existingIndex].cantidad + qty;
      updatedCart[existingIndex] = {
        ...updatedCart[existingIndex],
        cantidad: newQty,
        costo: cost, // override with newest cost
        subtotal: newQty * cost
      };
      setCart(updatedCart);
    } else {
      setCart(prev => [
        ...prev,
        {
          productoId: prod.id,
          nombre: prod.nombre,
          codigo: prod.codigo,
          cantidad: qty,
          costo: cost,
          subtotal: qty * cost
        }
      ]);
    }

    // Reset inputs
    setSelectedProductIndex('');
    setTempCantidad('1');
    setTempCosto('');
  };

  const handleRemoveFromCart = (idx) => {
    setCart(prev => prev.filter((_, i) => i !== idx));
  };

  const totalCompra = cart.reduce((sum, item) => sum + item.subtotal, 0);

  const handleRegisterCompra = async () => {
    setErrorMsg('');
    if (selectedProveedor === '') {
      setErrorMsg('Debe seleccionar un proveedor.');
      return;
    }

    if (cart.length === 0) {
      setErrorMsg('Debe agregar al menos un producto a la compra.');
      return;
    }

    setSaving(true);
    try {
      await compraService.createCompra({
        proveedorId: selectedProveedor,
        productos: cart.map(item => ({
          productoId: item.productoId,
          cantidad: item.cantidad,
          costo: item.costo
        }))
      });
      navigate('/compras');
    } catch (err) {
      setErrorMsg(err.message || 'Error al registrar la compra.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-container animate-fade">
      <div className="page-header">
        <div>
          <button onClick={() => navigate('/compras')} className="btn btn-secondary btn-sm" style={{ marginBottom: '1rem' }}>
            <ArrowLeft size={16} /> Volver a compras
          </button>
          <h1 className="page-title">Registrar Nueva Compra</h1>
          <p className="page-subtitle">Ingrese mercadería de proveedores y actualice automáticamente sus costos y existencias</p>
        </div>
      </div>

      {errorMsg && (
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
          {errorMsg}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '1.5rem', alignItems: 'flex-start' }}>
        {/* Left Side: Cart and Form Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Picker Panel */}
          <div className="glass-panel">
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--text-primary)' }}>
              1. Seleccione Productos para Adquirir
            </h3>
            
            <div className="form-row" style={{ alignItems: 'flex-end' }}>
              <div style={{ flex: 2 }}>
                <Input
                  label="Producto"
                  name="selectedProduct"
                  type="select"
                  value={selectedProductIndex}
                  onChange={handleProductSelectChange}
                  placeholder="Buscar y seleccionar producto..."
                  options={productos.map((p, idx) => ({ value: String(idx), label: `[${p.codigo}] ${p.nombre} (Stock: ${p.stock})` }))}
                  disabled={loading}
                />
              </div>

              <div style={{ flex: 1 }}>
                <Input
                  label="Cantidad"
                  name="cantidad"
                  type="number"
                  min="1"
                  value={tempCantidad}
                  onChange={(e) => setTempCantidad(e.target.value)}
                  disabled={loading}
                />
              </div>

              <div style={{ flex: 1 }}>
                <Input
                  label="Costo Unitario ($)"
                  name="costo"
                  type="number"
                  step="0.01"
                  value={tempCosto}
                  onChange={(e) => setTempCosto(e.target.value)}
                  disabled={loading}
                />
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <Button variant="secondary" onClick={handleAddToCart} disabled={loading} icon={Plus}>
                  Añadir
                </Button>
              </div>
            </div>
          </div>

          {/* Cart Table Panel */}
          <div className="glass-panel" style={{ padding: '0' }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-color)' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                Detalle del Carrito de Compra
              </h3>
            </div>
            
            <table className="table" style={{ border: 'none', borderRadius: '0' }}>
              <thead>
                <tr>
                  <th style={{ padding: '0.75rem 1.5rem' }}>Código</th>
                  <th style={{ padding: '0.75rem 1.5rem' }}>Producto</th>
                  <th style={{ padding: '0.75rem 1.5rem', textAlign: 'center', width: '90px' }}>Cant</th>
                  <th style={{ padding: '0.75rem 1.5rem', textAlign: 'right', width: '120px' }}>Costo Unit.</th>
                  <th style={{ padding: '0.75rem 1.5rem', textAlign: 'right', width: '130px' }}>Subtotal</th>
                  <th style={{ padding: '0.75rem 1.5rem', textAlign: 'center', width: '80px' }}>Quitar</th>
                </tr>
              </thead>
              <tbody>
                {cart.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                      El carrito de compra está vacío. Agregue productos arriba.
                    </td>
                  </tr>
                ) : (
                  cart.map((item, idx) => (
                    <tr key={idx}>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.8125rem' }}>{item.codigo}</td>
                      <td style={{ fontWeight: 500 }}>{item.nombre}</td>
                      <td style={{ textAlign: 'center' }}>{item.cantidad} uds</td>
                      <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(item.costo)}</td>
                      <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>{formatCurrency(item.subtotal)}</td>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          className="btn btn-danger btn-icon btn-sm"
                          onClick={() => handleRemoveFromCart(idx)}
                          title="Eliminar ítem"
                        >
                          <Trash2 size={12} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Side: Totals and Provider Registration */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="glass-panel">
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1.25rem', color: 'var(--text-primary)' }}>
              2. Datos del Proveedor y Cierre
            </h3>

            <Input
              label="Proveedor"
              name="proveedor"
              type="select"
              value={selectedProveedor}
              onChange={(e) => setSelectedProveedor(e.target.value)}
              placeholder="Seleccionar proveedor..."
              options={proveedores.map(p => ({ value: p.id, label: p.nombre }))}
              disabled={loading || saving}
              required
            />

            <div
              style={{
                backgroundColor: 'var(--bg-primary)',
                border: '1px dashed var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: '1.25rem',
                margin: '1.5rem 0',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                <span>Subtotal:</span>
                <span>{formatCurrency(totalCompra)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                <span>Impuestos:</span>
                <span>{formatCurrency(0)}</span>
              </div>
              <div style={{ height: '1px', backgroundColor: 'var(--border-color)', margin: '0.25rem 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.125rem', color: 'var(--text-primary)' }}>
                <span>Total Factura:</span>
                <span style={{ color: 'var(--danger-hover)' }}>{formatCurrency(totalCompra)}</span>
              </div>
            </div>

            <Button
              variant="success"
              onClick={handleRegisterCompra}
              disabled={loading || saving || cart.length === 0}
              loading={saving}
              icon={ShoppingBag}
              style={{ width: '100%', padding: '0.875rem' }}
            >
              Registrar Compra
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NuevaCompra;
