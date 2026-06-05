// src/services/productoService.js
import { apiClient } from './api';

const mapBackendProductoToFrontend = (prod) => {
  if (!prod) return null;
  return {
    id: prod.id_producto,
    codigo: prod.codigo_barras,
    nombre: prod.nombre,
    descripcion: prod.descripcion || '',
    categoriaId: prod.id_categoria,
    precioCosto: parseFloat(prod.precio_compra) || 0,
    precioVenta: parseFloat(prod.precio_venta) || 0,
    stock: parseInt(prod.stock) || 0,
    stockMinimo: parseInt(prod.stock_minimo) || 0,
    estado: prod.estado === 1 ? 'Activo' : 'Inactivo',
    proveedorId: prod.id_proveedor
  };
};

export const productoService = {
  getProductos: async () => {
    const data = await apiClient('/api/productos');
    return data.map(mapBackendProductoToFrontend);
  },

  getProductoById: async (id) => {
    const data = await apiClient(`/api/productos/${id}`);
    return mapBackendProductoToFrontend(data);
  },

  createProducto: async (productoData) => {
    const newProd = await apiClient('/api/productos', {
      method: 'POST',
      body: JSON.stringify({
        nombre: productoData.nombre,
        descripcion: productoData.descripcion || '',
        codigo_barras: productoData.codigo,
        precio_compra: parseFloat(productoData.precioCosto) || 0,
        precio_venta: parseFloat(productoData.precioVenta) || 0,
        stock: parseInt(productoData.stock) || 0,
        stock_minimo: parseInt(productoData.stockMinimo) || 0,
        id_categoria: productoData.categoriaId ? parseInt(productoData.categoriaId) : null,
        id_proveedor: productoData.proveedorId ? parseInt(productoData.proveedorId) : null
      })
    });
    return mapBackendProductoToFrontend(newProd);
  },

  updateProducto: async (id, productoData) => {
    const updatedProd = await apiClient(`/api/productos/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        nombre: productoData.nombre,
        descripcion: productoData.descripcion || '',
        codigo_barras: productoData.codigo,
        precio_compra: parseFloat(productoData.precioCosto) || 0,
        precio_venta: parseFloat(productoData.precioVenta) || 0,
        stock: parseInt(productoData.stock) || 0,
        stock_minimo: parseInt(productoData.stockMinimo) || 0,
        id_categoria: productoData.categoriaId ? parseInt(productoData.categoriaId) : null,
        id_proveedor: productoData.proveedorId ? parseInt(productoData.proveedorId) : null,
        estado: productoData.estado === 'Activo' ? 1 : 0
      })
    });
    return mapBackendProductoToFrontend(updatedProd);
  },

  deleteProducto: async (id) => {
    await apiClient(`/api/productos/${id}`, {
      method: 'DELETE'
    });
    return true;
  }
};
