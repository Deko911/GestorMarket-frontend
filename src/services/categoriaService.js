// src/services/categoriaService.js
import { apiClient } from './api';

const mapBackendCategoryToFrontend = (cat) => {
  if (!cat) return null;
  return {
    id: cat.id_categoria,
    nombre: cat.nombre,
    descripcion: cat.descripcion || ''
  };
};

export const categoriaService = {
  getCategorias: async (search = '') => {
    const url = search ? `/api/categorias?search=${encodeURIComponent(search)}` : '/api/categorias';
    const categories = await apiClient(url);
    return categories.map(mapBackendCategoryToFrontend);
  },

  createCategoria: async (categoriaData) => {
    const newCat = await apiClient('/api/categorias', {
      method: 'POST',
      body: JSON.stringify({
        nombre: categoriaData.nombre,
        descripcion: categoriaData.descripcion || ''
      })
    });
    return mapBackendCategoryToFrontend(newCat);
  },

  updateCategoria: async (id, categoriaData) => {
    const updatedCat = await apiClient(`/api/categorias/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        nombre: categoriaData.nombre,
        descripcion: categoriaData.descripcion !== undefined ? categoriaData.descripcion : ''
      })
    });
    return mapBackendCategoryToFrontend(updatedCat);
  },

  deleteCategoria: async (id) => {
    await apiClient(`/api/categorias/${id}`, {
      method: 'DELETE'
    });
    return true;
  }
};
