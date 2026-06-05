// src/services/compraService.js
import { apiClient } from './api';

const mapBackendCompraToFrontend = (compra) => {
  if (!compra) return null;
  const items = compra.detalles || compra.productos || [];
  return {
    id: compra.id_compra,
    proveedorId: compra.id_proveedor,
    fecha: compra.fecha_compra || compra.fecha,
    total: parseFloat(compra.total) || 0,
    productos: items.map(p => ({
      productoId: p.id_producto,
      cantidad: parseInt(p.cantidad) || 0,
      costo: parseFloat(p.costo_unitario || p.costo) || 0,
      subtotal: parseFloat(p.subtotal) || ((parseInt(p.cantidad) || 0) * (parseFloat(p.costo_unitario || p.costo) || 0))
    }))
  };
};

export const compraService = {
  getCompras: async (fechaInicio = '', fechaFin = '') => {
    let url = '/api/compras';
    const params = [];
    if (fechaInicio) params.push(`fecha_inicio=${fechaInicio}`);
    if (fechaFin) params.push(`fecha_fin=${fechaFin}`);
    if (params.length > 0) {
      url += `?${params.join('&')}`;
    }
    
    const compras = await apiClient(url);
    // Sort purchases by date descending
    return compras.map(mapBackendCompraToFrontend).sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  },

  getCompraById: async (id) => {
    const data = await apiClient(`/api/compras/${id}`);
    return mapBackendCompraToFrontend(data);
  },

  createCompra: async (compraData) => {
    if (!compraData.proveedorId) {
      throw new Error('Debe seleccionar un proveedor.');
    }

    if (!compraData.productos || compraData.productos.length === 0) {
      throw new Error('Debe agregar al menos un producto a la compra.');
    }

    const payload = {
      id_proveedor: parseInt(compraData.proveedorId),
      productos: compraData.productos.map(item => ({
        id_producto: parseInt(item.productoId),
        cantidad: parseInt(item.cantidad) || 0,
        costo_unitario: parseFloat(item.costo) || 0
      }))
    };

    const newCompra = await apiClient('/api/compras', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    return mapBackendCompraToFrontend(newCompra);
  }
};
