// src/utils/permissions.js

// Defines permission mapping for roles
const ROLE_PERMISSIONS = {
  admin: [
    'dashboard',
    'productos',
    'categorias',
    'proveedores',
    'compras',
    'ventas',
    'inventario',
    'reportes',
    'usuarios'
  ],
  empleado: [
    'dashboard',
    'productos',
    'categorias',
    'proveedores',
    'compras',
    'ventas',
    'inventario'
  ]
};

export const hasPermission = (rol, moduleName) => {
  if (!rol) return false;
  const permissions = ROLE_PERMISSIONS[rol.toLowerCase()];
  if (!permissions) return false;
  return permissions.includes(moduleName.toLowerCase());
};

export const getAllowedRoutes = (rol) => {
  if (!rol) return [];
  return ROLE_PERMISSIONS[rol.toLowerCase()] || [];
};
