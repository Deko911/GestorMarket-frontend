// src/services/inventarioService.js
import { apiClient } from './api';

const mapBackendMovementToFrontend = (m) => {
  if (!m) return null;
  
  let tipo = m.tipo_movimiento || m.tipo || 'Entrada';
  // Standardize uppercase/lowercase
  if (tipo.toUpperCase() === 'ENTRADA') tipo = 'Entrada';
  else if (tipo.toUpperCase() === 'SALIDA') tipo = 'Salida';
  else if (tipo.toUpperCase() === 'AJUSTE') tipo = 'Ajuste';

  return {
    id: m.id_movimiento || m.id,
    productoId: m.id_producto || m.productoId,
    tipo,
    cantidad: parseInt(m.cantidad) || 0,
    fecha: m.fecha_movimiento || m.fecha,
    motivo: m.observacion || m.motivo || ''
  };
};

export const inventarioService = {
  getMovimientos: async () => {
    const data = await apiClient('/api/inventario/movimientos');
    return data.map(mapBackendMovementToFrontend).sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  },

  ajustarInventario: async (ajusteData) => {
    const qty = parseInt(ajusteData.cantidad) || 0;
    if (qty <= 0) {
      throw new Error('La cantidad del ajuste debe ser mayor que 0.');
    }

    if (!ajusteData.motivo || ajusteData.motivo.trim() === '') {
      throw new Error('Debe proporcionar un motivo para el ajuste.');
    }

    const payload = {
      id_producto: parseInt(ajusteData.productoId),
      // Positive for Entrada, negative for Salida
      cantidad: ajusteData.tipo === 'Entrada' ? qty : -qty,
      observacion: ajusteData.motivo.trim()
    };

    const data = await apiClient('/api/inventario/ajuste', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    return mapBackendMovementToFrontend(data);
  }
};
