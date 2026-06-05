// src/routes/AppRoutes.jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import MainLayout from '../layouts/MainLayout';
import AuthLayout from '../layouts/AuthLayout';

// Protection
import PrivateRoute from './PrivateRoute';
import RoleRoute from './RoleRoute';

// Pages
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import Productos from '../pages/Productos';
import CrearProducto from '../pages/CrearProducto';
import EditarProducto from '../pages/EditarProducto';
import Categorias from '../pages/Categorias';
import Proveedores from '../pages/Proveedores';
import Compras from '../pages/Compras';
import NuevaCompra from '../pages/NuevaCompra';
import Ventas from '../pages/Ventas';
import NuevaVenta from '../pages/NuevaVenta';
import Inventario from '../pages/Inventario';
import Reportes from '../pages/Reportes';
import Usuarios from '../pages/Usuarios';
import NotFound from '../pages/NotFound';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Auth Route */}
      <Route
        path="/login"
        element={
          <AuthLayout>
            <Login />
          </AuthLayout>
        }
      />

      {/* Protected Main Routes */}
      <Route
        path="/"
        element={
          <PrivateRoute>
            <MainLayout />
          </PrivateRoute>
        }
      >
        {/* Child Pages inside MainLayout */}
        <Route index element={<Dashboard />} />
        
        {/* Products */}
        <Route path="productos" element={<Productos />} />
        <Route path="productos/crear" element={<CrearProducto />} />
        <Route path="productos/editar/:id" element={<EditarProducto />} />
        
        {/* Categories */}
        <Route path="categorias" element={<Categorias />} />
        
        {/* Providers */}
        <Route path="proveedores" element={<Proveedores />} />
        
        {/* Purchases */}
        <Route path="compras" element={<Compras />} />
        <Route path="compras/nueva" element={<NuevaCompra />} />
        
        {/* Sales */}
        <Route path="ventas" element={<Ventas />} />
        <Route path="ventas/nueva" element={<NuevaVenta />} />
        
        {/* Inventory */}
        <Route path="inventario" element={<Inventario />} />
        
        {/* Admin-only Modules */}
        <Route
          path="reportes"
          element={
            <RoleRoute moduleName="reportes">
              <Reportes />
            </RoleRoute>
          }
        />
        <Route
          path="usuarios"
          element={
            <RoleRoute moduleName="usuarios">
              <Usuarios />
            </RoleRoute>
          }
        />

        {/* 404 Catch All */}
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Fallback redirect */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default AppRoutes;
// Correct exports are critical for router mapping
