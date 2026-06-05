// src/pages/NuevaVenta.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, CheckCircle, Search } from 'lucide-react';
import { ventaService } from '../services/ventaService';
import { productoService } from '../services/productoService';
import { formatCurrency } from '../utils/formatCurrency';
import Input from '../components/Input';
import Button from '../components/Button';

const NuevaVenta = () => {
  const navigate = useNavigate();

  // Data lists
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);

  // Cart and client state
  const [cliente, setCliente] = useState('Público General');
  const [metodoPago, setMetodoPago] = useState('Efectivo');
  const [cart, setCart] = useState([]); // array of { productoId, nombre, codigo, cantidad, precio, subtotal, maxStock }

  // Temp search/add state
  const [selectedProductIndex, setSelectedProductIndex] = useState('');
  const [tempCantidad, setTempCantidad] = useState('1');
  const [tempPrecio, setTempPrecio] = useState('');
  const [availableStock, setAvailableStock] = useState(0);

  // Cashier calculator
  const [efectivoRecibido, setEfectivoRecibido] = useState('');
  const [vuelto, setVuelto] = useState(null);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchProductos = async () => {
      try {
        const prods = await productoService.getProductos();
        // Only active products with stock > 0
        setProductos(prods.filter(p => p.estado === 'Activo' && p.stock > 0));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProductos();
  }, []);

  const handleProductSelectChange = (e) => {
    const idxStr = e.target.value;
    setSelectedProductIndex(idxStr);

    if (idxStr !== '') {
      const prod = productos[parseInt(idxStr)];
      if (prod) {
        setTempPrecio(String(prod.precioVenta));
        
        // Calculate remaining available stock by subtracting what's already in the cart
        const inCartItem = cart.find(item => item.productoId === prod.id);
        const inCartQty = inCartItem ? inCartItem.cantidad : 0;
        setAvailableStock(prod.stock - inCartQty);
      }
    } else {
      setTempPrecio('');
      setAvailableStock(0);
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
    const price = parseFloat(tempPrecio) || 0;

    if (qty <= 0) {
      setErrorMsg('La cantidad debe ser mayor a 0.');
      return;
    }
    if (price <= 0) {
      setErrorMsg('El precio de venta debe ser mayor a 0.');
      return;
    }

    if (qty > availableStock) {
      setErrorMsg(`Cantidad supera el stock disponible. Stock máximo restante: ${availableStock} uds.`);
      return;
    }

    const existingIndex = cart.findIndex(item => item.productoId === prod.id);

    if (existingIndex !== -1) {
      const updatedCart = [...cart];
      const newQty = updatedCart[existingIndex].cantidad + qty;
      updatedCart[existingIndex] = {
        ...updatedCart[existingIndex],
        cantidad: newQty,
        precio: price,
        subtotal: newQty * price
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
          precio: price,
          subtotal: qty * price,
          maxStock: prod.stock
        }
      ]);
    }

    // Reset inputs
    setSelectedProductIndex('');
    setTempCantidad('1');
    setTempPrecio('');
    setAvailableStock(0);
  };

  const handleRemoveFromCart = (idx) => {
    setCart(prev => prev.filter((_, i) => i !== idx));
  };

  const totalVenta = cart.reduce((sum, item) => sum + item.subtotal, 0);

  // Calculate change in real-time
  useEffect(() => {
    if (metodoPago === 'Efectivo' && efectivoRecibido !== '') {
      const cash = parseFloat(efectivoRecibido) || 0;
      setVuelto(cash >= totalVenta ? cash - totalVenta : null);
    } else {
      setVuelto(null);
    }
  }, [efectivoRecibido, totalVenta, metodoPago]);

  const handleConfirmVenta = async () => {
    setErrorMsg('');
    if (cart.length === 0) {
      setErrorMsg('El carrito está vacío. Agregue productos para realizar la venta.');
      return;
    }

    if (metodoPago === 'Efectivo' && efectivoRecibido !== '') {
      const cash = parseFloat(efectivoRecibido) || 0;
      if (cash < totalVenta) {
        setErrorMsg('El dinero recibido es menor que el total de la venta.');
        return;
      }
    }

    setSaving(true);
    try {
      await ventaService.createVenta({
        cliente,
        metodoPago,
        productos: cart.map(item => ({
          productoId: item.productoId,
          cantidad: item.cantidad,
          precio: item.precio
        }))
      });
      navigate('/ventas');
    } catch (err) {
      setErrorMsg(err.message || 'Error al registrar la venta.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-container animate-fade">
      <div className="page-header">
        <div>
          <button onClick={() => navigate('/ventas')} className="btn btn-secondary btn-sm" style={{ marginBottom: '1rem' }}>
            <ArrowLeft size={16} /> Volver a ventas
          </button>
          <h1 className="page-title">Caja Registradora - Nueva Venta</h1>
          <p className="page-subtitle">Realice facturación de productos, valide stock en tiempo real y calcule vueltos</p>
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

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '1.5rem', alignItems: 'flex-start' }}>
        {/* Left column: Add products and Cart items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Cart Add Panel */}
          <div className="glass-panel">
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--text-primary)' }}>
              1. Buscar y Añadir Productos
            </h3>

            <div className="form-row" style={{ alignItems: 'flex-end' }}>
              <div style={{ flex: 2.5 }}>
                <Input
                  label="Buscar Producto"
                  name="productSelector"
                  type="select"
                  value={selectedProductIndex}
                  onChange={handleProductSelectChange}
                  placeholder="Seleccione un producto en stock..."
                  options={productos.map((p, idx) => ({ value: String(idx), label: `[${p.codigo}] ${p.nombre} (Disponibles: ${p.stock})` }))}
                  disabled={loading}
                />
              </div>

              <div style={{ flex: 1 }}>
                <Input
                  label="Cantidad"
                  name="cantidad"
                  type="number"
                  min="1"
                  max={availableStock}
                  value={tempCantidad}
                  onChange={(e) => setTempCantidad(e.target.value)}
                  disabled={loading || selectedProductIndex === ''}
                />
              </div>

              <div style={{ flex: 1 }}>
                <Input
                  label="Precio Venta ($)"
                  name="precio"
                  type="number"
                  step="0.01"
                  value={tempPrecio}
                  onChange={(e) => setTempPrecio(e.target.value)}
                  disabled={loading || selectedProductIndex === ''}
                />
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <Button variant="success" onClick={handleAddToCart} disabled={loading || selectedProductIndex === ''} icon={Plus}>
                  Añadir
                </Button>
              </div>
            </div>
            {selectedProductIndex !== '' && (
              <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', display: 'block', marginTop: '-0.5rem' }}>
                Stock máximo restante para añadir: <strong>{availableStock} uds</strong>
              </span>
            )}
          </div>

          {/* Cart Items Details */}
          <div className="glass-panel" style={{ padding: '0' }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-color)' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                Detalles del Carrito de Venta
              </h3>
            </div>

            <table className="table" style={{ border: 'none', borderRadius: '0' }}>
              <thead>
                <tr>
                  <th style={{ padding: '0.75rem 1.5rem' }}>Código</th>
                  <th style={{ padding: '0.75rem 1.5rem' }}>Producto</th>
                  <th style={{ padding: '0.75rem 1.5rem', textAlign: 'center', width: '90px' }}>Cant</th>
                  <th style={{ padding: '0.75rem 1.5rem', textAlign: 'right', width: '120px' }}>Precio Unit.</th>
                  <th style={{ padding: '0.75rem 1.5rem', textAlign: 'right', width: '130px' }}>Subtotal</th>
                  <th style={{ padding: '0.75rem 1.5rem', textAlign: 'center', width: '80px' }}>Quitar</th>
                </tr>
              </thead>
              <tbody>
                {cart.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                      El carrito está vacío. Agregue productos para facturar.
                    </td>
                  </tr>
                ) : (
                  cart.map((item, idx) => (
                    <tr key={idx}>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.8125rem' }}>{item.codigo}</td>
                      <td style={{ fontWeight: 500 }}>{item.nombre}</td>
                      <td style={{ textAlign: 'center' }}>{item.cantidad} uds</td>
                      <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(item.precio)}</td>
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

        {/* Right column: Totals, Payment Method, Change Calculator */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="glass-panel">
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1.25rem', color: 'var(--text-primary)' }}>
              2. Datos del Cliente y Pago
            </h3>

            <Input
              label="Nombre del Cliente"
              name="cliente"
              value={cliente}
              onChange={(e) => setCliente(e.target.value)}
              placeholder="Ej. Público General, Andrés..."
              disabled={saving}
            />

            <Input
              label="Método de Pago"
              name="metodoPago"
              type="select"
              value={metodoPago}
              onChange={(e) => setMetodoPago(e.target.value)}
              options={[
                { value: 'Efectivo', label: 'Efectivo' },
                { value: 'Tarjeta de Crédito/Débito', label: 'Tarjeta de Crédito/Débito' },
                { value: 'Transferencia Bancaria', label: 'Transferencia Bancaria' }
              ]}
              disabled={saving}
            />

            {metodoPago === 'Efectivo' && (
              <div className="animate-fade" style={{ marginTop: '0.5rem' }}>
                <Input
                  label="Efectivo Recibido ($)"
                  name="efectivoRecibido"
                  type="number"
                  value={efectivoRecibido}
                  onChange={(e) => setEfectivoRecibido(e.target.value)}
                  placeholder="Ej. 10.00"
                  disabled={saving}
                />
              </div>
            )}

            {/* Total display */}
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
                <span>{formatCurrency(totalVenta)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                <span>Descuento:</span>
                <span>{formatCurrency(0)}</span>
              </div>
              <div style={{ height: '1px', backgroundColor: 'var(--border-color)', margin: '0.25rem 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.125rem', color: 'var(--text-primary)' }}>
                <span>Total a Pagar:</span>
                <span style={{ color: 'var(--success-hover)' }}>{formatCurrency(totalVenta)}</span>
              </div>

              {/* Change calculator result */}
              {vuelto !== null && (
                <div
                  className="animate-fade"
                  style={{
                    marginTop: '0.75rem',
                    padding: '0.5rem',
                    backgroundColor: 'var(--success-light)',
                    color: 'var(--success-hover)',
                    borderRadius: 'var(--radius-sm)',
                    textAlign: 'center',
                    fontWeight: 700,
                    fontSize: '1rem',
                    border: '1px solid rgba(16, 185, 129, 0.2)'
                  }}
                >
                  Cambio a entregar: {formatCurrency(vuelto)}
                </div>
              )}
            </div>

            <Button
              variant="success"
              onClick={handleConfirmVenta}
              disabled={saving || cart.length === 0}
              loading={saving}
              icon={CheckCircle}
              style={{ width: '100%', padding: '0.875rem' }}
            >
              Confirmar y Cobrar Venta
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NuevaVenta;
