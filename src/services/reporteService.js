// src/services/reporteService.js
import { apiClient } from './api';
import { productoService } from './productoService';

export const reporteService = {
  getReporteVentas: async (fechaInicio, fechaFin) => {
    try {
      // 1. Get daily aggregates
      let salesAggUrl = '/api/reportes/ventas?agrupar_por=diario';
      if (fechaInicio) salesAggUrl += `&fecha_inicio=${fechaInicio}`;
      if (fechaFin) salesAggUrl += `&fecha_fin=${fechaFin}`;
      const salesAgg = await apiClient(salesAggUrl);

      const totalVendido = salesAgg.reduce((sum, item) => sum + (parseFloat(item.ingresos) || 0), 0);
      const cantidadVentas = salesAgg.reduce((sum, item) => sum + (parseInt(item.total_ventas) || 0), 0);

      // 2. Get most sold products ranking
      const rankingRaw = await apiClient('/api/reportes/productos?criterio=mas_vendidos');
      const productosMasVendidos = rankingRaw.map(p => ({
        productoId: p.id_producto,
        nombre: p.nombre,
        cantidad: parseInt(p.total_vendido) || 0,
        total: parseFloat(p.ingresos_generados) || 0
      }));

      return {
        totalVendido,
        cantidadVentas,
        productosMasVendidos
      };
    } catch (e) {
      console.warn('Backend report error, falling back to client calculation', e);
      // Fallback: Fetch raw sales and aggregate
      let url = '/api/ventas';
      const params = [];
      if (fechaInicio) params.push(`fecha_inicio=${fechaInicio}`);
      if (fechaFin) params.push(`fecha_fin=${fechaFin}`);
      if (params.length > 0) {
        url += `?${params.join('&')}`;
      }
      
      const sales = await apiClient(url);
      const totalVendido = sales.reduce((sum, v) => sum + (parseFloat(v.total) || 0), 0);
      const cantidadVentas = sales.length;

      // Group products
      const productSales = {};
      sales.forEach(v => {
        const items = v.productos || [];
        items.forEach(p => {
          const id = p.id_producto || p.productoId;
          const qty = parseInt(p.cantidad) || 0;
          const price = parseFloat(p.precio_unitario || p.precio) || 0;
          if (!productSales[id]) {
            productSales[id] = { cantidad: 0, total: 0 };
          }
          productSales[id].cantidad += qty;
          productSales[id].total += qty * price;
        });
      });

      const products = await productoService.getProductos();
      const productsMap = {};
      products.forEach(p => {
        productsMap[p.id] = p;
      });

      const productosMasVendidos = Object.keys(productSales).map(prodId => {
        const prod = productsMap[prodId];
        return {
          productoId: parseInt(prodId) || prodId,
          nombre: prod ? prod.nombre : 'Producto Eliminado',
          cantidad: productSales[prodId].cantidad,
          total: productSales[prodId].total
        };
      }).sort((a, b) => b.cantidad - a.cantidad);

      return {
        totalVendido,
        cantidadVentas,
        productosMasVendidos
      };
    }
  },

  getReporteInventario: async () => {
    // Fetch products first
    const products = await productoService.getProductos();
    const totalItems = products.filter(p => p.estado === 'Activo').length;
    const totalValorInventario = products
      .filter(p => p.estado === 'Activo')
      .reduce((sum, p) => sum + (p.stock * p.precioCosto), 0);

    const mapBackendProduct = (p) => {
      if (!p) return null;
      return {
        id: p.id_producto || p.id,
        nombre: p.nombre,
        stock: parseInt(p.stock) || 0,
        stockMinimo: parseInt(p.stock_minimo || p.stockMinimo) || 0,
        estado: p.estado === 1 || p.estado === 'Activo' ? 'Activo' : 'Inactivo'
      };
    };

    try {
      // Call reports/inventario filters
      const [agotadosRaw, bajoStockRaw, sinMovimientoRaw] = await Promise.all([
        apiClient('/api/reportes/inventario?filtro=agotados').catch(() => []),
        apiClient('/api/reportes/inventario?filtro=bajo_stock').catch(() => []),
        apiClient('/api/reportes/inventario?filtro=sin_movimiento').catch(() => [])
      ]);

      const productosAgotados = Array.isArray(agotadosRaw) ? agotadosRaw.map(mapBackendProduct) : [];
      const productosBajoStock = Array.isArray(bajoStockRaw) ? bajoStockRaw.map(mapBackendProduct) : [];
      const productosSinMovimiento = Array.isArray(sinMovimientoRaw) ? sinMovimientoRaw.map(mapBackendProduct) : [];

      return {
        productosAgotados,
        productosBajoStock,
        productosSinMovimiento,
        totalValorInventario,
        totalItems
      };
    } catch (e) {
      console.warn('Report inventario failed, computing from raw product list', e);
      const productosAgotados = products.filter(p => p.stock === 0 && p.estado === 'Activo');
      const productosBajoStock = products.filter(p => p.stock > 0 && p.stock <= p.stockMinimo && p.estado === 'Activo');
      const productosSinMovimiento = products.filter(p => p.estado === 'Activo');

      return {
        productosAgotados,
        productosBajoStock,
        productosSinMovimiento,
        totalValorInventario,
        totalItems
      };
    }
  },

  getReporteCompras: async (fechaInicio, fechaFin) => {
    let url = '/api/reportes/compras';
    const params = [];
    if (fechaInicio) params.push(`fecha_inicio=${fechaInicio}`);
    if (fechaFin) params.push(`fecha_fin=${fechaFin}`);
    if (params.length > 0) {
      url += `?${params.join('&')}`;
    }

    try {
      const data = await apiClient(url);
      const purchases = Array.isArray(data) ? data : [];
      const totalComprado = purchases.reduce((sum, c) => sum + (parseFloat(c.total) || 0), 0);
      const cantidadCompras = purchases.length;

      // Group purchases by provider name
      const providerPurchases = {};
      purchases.forEach(c => {
        const name = c.proveedor_nombre || 'Proveedor Eliminado';
        const total = parseFloat(c.total) || 0;
        providerPurchases[name] = (providerPurchases[name] || 0) + total;
      });

      const comprasProveedores = Object.keys(providerPurchases).map((name, index) => ({
        proveedorId: index,
        nombre: name,
        total: providerPurchases[name]
      })).sort((a, b) => b.total - a.total);

      const comprasMapped = purchases.map(c => ({
        id: c.id_compra,
        proveedorId: c.id_proveedor || 0,
        fecha: c.fecha_compra,
        total: parseFloat(c.total) || 0
      }));

      return {
        totalComprado,
        cantidadCompras,
        comprasProveedores,
        compras: comprasMapped
      };
    } catch (e) {
      console.warn('Report compras failed, computing from raw purchases list', e);
      let purchasesUrl = '/api/compras';
      const pParams = [];
      if (fechaInicio) pParams.push(`fecha_inicio=${fechaInicio}`);
      if (fechaFin) pParams.push(`fecha_fin=${fechaFin}`);
      if (pParams.length > 0) {
        purchasesUrl += `?${pParams.join('&')}`;
      }
      
      const purchases = await apiClient(purchasesUrl);
      const totalComprado = purchases.reduce((sum, c) => sum + (parseFloat(c.total) || 0), 0);
      const cantidadCompras = purchases.length;

      return {
        totalComprado,
        cantidadCompras,
        comprasProveedores: [],
        compras: purchases
      };
    }
  }
};
