// src/services/proveedorService.js
import { apiClient } from './api';

const mapBackendProveedorToFrontend = (prov) => {
  if (!prov) return null;
  return {
    id: prov.id_proveedor,
    nombre: prov.nombre,
    contacto: prov.direccion || '',
    telefono: prov.telefono || '',
    email: prov.correo || ''
  };
};

export const proveedorService = {
  getProveedores: async () => {
    const data = await apiClient('/api/proveedores');
    return data.map(mapBackendProveedorToFrontend);
  },

  createProveedor: async (proveedorData) => {
    const newProv = await apiClient('/api/proveedores', {
      method: 'POST',
      body: JSON.stringify({
        nombre: proveedorData.nombre,
        telefono: proveedorData.telefono || '',
        correo: proveedorData.email || '',
        direccion: proveedorData.contacto || ''
      })
    });
    return mapBackendProveedorToFrontend(newProv);
  },

  updateProveedor: async (id, proveedorData) => {
    // Attempt standard REST PUT request
    const updatedProv = await apiClient(`/api/proveedores/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        nombre: proveedorData.nombre,
        telefono: proveedorData.telefono || '',
        correo: proveedorData.email || '',
        direccion: proveedorData.contacto || ''
      })
    });
    return mapBackendProveedorToFrontend(updatedProv);
  },

  deleteProveedor: async (id) => {
    // Attempt standard REST DELETE request
    await apiClient(`/api/proveedores/${id}`, {
      method: 'DELETE'
    });
    return true;
  }
};
