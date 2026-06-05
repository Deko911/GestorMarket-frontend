// src/services/authService.js
import { apiClient } from './api';

const mapBackendUserToFrontend = (user) => {
  if (!user) return null;
  return {
    id: user.id_usuario,
    nombre: user.nombre,
    email: user.correo,
    rol: user.rol?.toUpperCase() === 'ADMINISTRADOR' ? 'admin' : 'empleado',
    estado: user.estado === 0 ? 'Inactivo' : 'Activo'
  };
};

export const authService = {
  login: async (email, password) => {
    const data = await apiClient('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ correo: email, contrasena: password })
    });
    
    const session = {
      user: mapBackendUserToFrontend(data.user),
      token: data.token
    };
    
    localStorage.setItem('gestormarket_session', JSON.stringify(session));
    return session;
  },

  logout: async () => {
    try {
      await apiClient('/api/auth/logout', { method: 'POST' });
    } catch (e) {
      // Ignore network errors on logout, proceed with clearing local session
    }
    localStorage.removeItem('gestormarket_session');
    return true;
  },

  getCurrentSession: () => {
    const session = localStorage.getItem('gestormarket_session');
    return session ? JSON.parse(session) : null;
  },

  // User management (only accessible by Admin)
  getUsers: async () => {
    const users = await apiClient('/api/usuarios');
    return users.map(mapBackendUserToFrontend);
  },

  createUser: async (userData) => {
    const newUser = await apiClient('/api/usuarios', {
      method: 'POST',
      body: JSON.stringify({
        nombre: userData.nombre,
        correo: userData.email,
        contrasena: userData.clave || '123456',
        rol: userData.rol === 'admin' ? 'ADMINISTRADOR' : 'EMPLEADO'
      })
    });
    return mapBackendUserToFrontend(newUser);
  },

  updateUser: async (userId, userData) => {
    const body = {
      nombre: userData.nombre,
      correo: userData.email,
      rol: userData.rol === 'admin' ? 'ADMINISTRADOR' : 'EMPLEADO'
    };
    if (userData.clave) {
      body.contrasena = userData.clave;
    }
    const updatedUser = await apiClient(`/api/usuarios/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(body)
    });
    return mapBackendUserToFrontend(updatedUser);
  },

  deleteUser: async (userId) => {
    await apiClient(`/api/usuarios/${userId}`, {
      method: 'DELETE'
    });
    return true;
  }
};
