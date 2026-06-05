// src/services/ventaService.js
import { apiClient } from './api';

const mapFrontendPaymentMethodToBackend = (method) => {
  const mapping = {
    'Efectivo': 'EFECTIVO',
    'Tarjeta de Crédito/Débito': 'TARJETA_DEBITO',
    'Transferencia Bancaria': 'TRANSFERENCIA'
  };
  return mapping[method] || 'EFECTIVO';
};

const mapBackendPaymentMethodToFrontend = (method) => {
  const mapping = {
    'EFECTIVO': 'Efectivo',
    'TARJETA_DEBITO': 'Tarjeta de Crédito/Débito',
    'TARJETA_CREDITO': 'Tarjeta de Crédito/Débito',
    'NEQUI': 'Transferencia Bancaria',
    'DAVIPLATA': 'Transferencia Bancaria',
    'TRANSFERENCIA': 'Transferencia Bancaria'
  };
  return mapping[method] || method;
};

const mapBackendVentaToFrontend = (venta) => {
  if (!venta) return null;
  const items = venta.detalles || venta.productos || [];
  return {
    id: venta.id_venta,
    cliente: venta.cliente || 'Público General',
    fecha: venta.fecha_venta || venta.fecha,
    total: parseFloat(venta.total) || 0,
    metodoPago: mapBackendPaymentMethodToFrontend(venta.metodo_pago),
    productos: items.map(p => ({
      productoId: p.id_producto,
      cantidad: parseInt(p.cantidad) || 0,
      precio: parseFloat(p.precio_unitario || p.precio) || 0,
      subtotal: parseFloat(p.subtotal) || ((parseInt(p.cantidad) || 0) * (parseFloat(p.precio_unitario || p.precio) || 0))
    }))
  };
};

export const ventaService = {
  getVentas: async (fechaInicio = '', fechaFin = '', idUsuario = '') => {
    let url = '/api/ventas';
    const params = [];
    if (fechaInicio) params.push(`fecha_inicio=${fechaInicio}`);
    if (fechaFin) params.push(`fecha_fin=${fechaFin}`);
    if (idUsuario) params.push(`id_usuario=${idUsuario}`);
    if (params.length > 0) {
      url += `?${params.join('&')}`;
    }

    const data = await apiClient(url);
    // Sort sales by date descending
    return data.map(mapBackendVentaToFrontend).sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  },

  getVentaById: async (id) => {
    const data = await apiClient(`/api/ventas/${id}`);
    return mapBackendVentaToFrontend(data);
  },

  createVenta: async (ventaData) => {
    if (!ventaData.productos || ventaData.productos.length === 0) {
      throw new Error('El carrito de venta está vacío.');
    }

    const payload = {
      cliente: ventaData.cliente || 'Público General',
      metodo_pago: mapFrontendPaymentMethodToBackend(ventaData.metodoPago || 'Efectivo'),
      productos: ventaData.productos.map(item => ({
        id_producto: parseInt(item.productoId),
        cantidad: parseInt(item.cantidad) || 0,
        precio_unitario: parseFloat(item.precio) || 0
      }))
    };

    const newVenta = await apiClient('/api/ventas', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    return mapBackendVentaToFrontend(newVenta);
  }
};
