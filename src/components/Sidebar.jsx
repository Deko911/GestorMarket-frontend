// src/components/Sidebar.jsx
import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Tags,
  Boxes,
  ShoppingCart,
  PlusCircle,
  History,
  TrendingUp,
  Truck,
  Users as UsersIcon,
  LogOut,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const Sidebar = ({ collapsed }) => {
  const { canAccess, logout } = useAuth();
  
  // Local states for submenus expansion
  const [prodOpen, setProdOpen] = useState(false);
  const [salesOpen, setSalesOpen] = useState(false);
  const [purchasesOpen, setPurchasesOpen] = useState(false);

  const activeStyle = {
    color: 'var(--primary)',
    backgroundColor: 'var(--primary-light)',
    fontWeight: '600'
  };

  const navLinkClass = ({ isActive }) => {
    return `sidebar-link ${isActive ? 'active' : ''}`;
  };

  return (
    <aside
      style={{
        width: collapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)',
        backgroundColor: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border-color)',
        height: '100vh',
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 200,
        display: 'flex',
        flexDirection: 'column',
        transition: 'width var(--transition-normal), background-color var(--transition-normal)'
      }}
    >
      {/* Brand logo container */}
      <div
        style={{
          height: 'var(--navbar-height)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'flex-start',
          padding: collapsed ? '0' : '0 1.5rem',
          borderBottom: '1px solid var(--border-color)'
        }}
      >
        {!collapsed ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ backgroundColor: 'var(--primary)', color: '#ffffff', padding: '0.375rem', borderRadius: 'var(--radius-md)' }}>
              <Boxes size={22} />
            </div>
            <span style={{ fontSize: '1.25rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--text-primary)', letterSpacing: '-0.025em' }}>
              Gestor<span style={{ color: 'var(--primary)' }}>Market</span>
            </span>
          </div>
        ) : (
          <div style={{ backgroundColor: 'var(--primary)', color: '#ffffff', padding: '0.5rem', borderRadius: 'var(--radius-md)' }}>
            <Boxes size={24} />
          </div>
        )}
      </div>

      {/* Navigation menu */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '1rem 0.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.25rem'
        }}
      >
        <style>{`
          .sidebar-link {
            display: flex;
            align-items: center;
            gap: 0.875rem;
            padding: 0.75rem 1rem;
            color: var(--text-secondary);
            font-size: 0.9375rem;
            font-weight: 500;
            border-radius: var(--radius-md);
            transition: all var(--transition-fast);
            cursor: pointer;
            text-decoration: none;
          }
          .sidebar-link:hover {
            color: var(--text-primary);
            background-color: var(--bg-hover);
          }
          .sidebar-link.active {
            color: var(--primary);
            background-color: var(--primary-light);
            font-weight: 600;
          }
          .sidebar-submenu {
            display: flex;
            flex-direction: column;
            gap: 0.125rem;
            margin-left: 1.5rem;
            padding: 0.25rem 0;
            border-left: 1px solid var(--border-color);
            padding-left: 1rem;
            animation: slideDown 0.2s ease-out forwards;
          }
          @keyframes slideDown {
            from { opacity: 0; transform: translateY(-5px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>

        {/* Dashboard */}
        {canAccess('dashboard') && (
          <NavLink to="/" className={navLinkClass}>
            <LayoutDashboard size={20} />
            {!collapsed && <span>Dashboard</span>}
          </NavLink>
        )}

        {/* Productos (Submenu) */}
        {canAccess('productos') && (
          <div>
            <div
              className={`sidebar-link ${(prodOpen && !collapsed) ? 'active' : ''}`}
              onClick={() => !collapsed && setProdOpen(!prodOpen)}
            >
              <Package size={20} />
              {!collapsed && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <span>Productos</span>
                  {prodOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
              )}
            </div>
            
            {((prodOpen && !collapsed) || (collapsed && false)) && (
              <div className="sidebar-submenu">
                <NavLink to="/productos" className={navLinkClass} end>
                  <History size={16} />
                  <span>Lista</span>
                </NavLink>
                <NavLink to="/categorias" className={navLinkClass}>
                  <Tags size={16} />
                  <span>Categorías</span>
                </NavLink>
              </div>
            )}
            
            {collapsed && (
              <>
                <NavLink to="/productos" className={navLinkClass} title="Lista de Productos" style={{ display: 'none' }} />
                <NavLink to="/categorias" className={navLinkClass} title="Categorías" style={{ display: 'none' }} />
              </>
            )}
          </div>
        )}

        {/* Inventario */}
        {canAccess('inventario') && (
          <NavLink to="/inventario" className={navLinkClass}>
            <Boxes size={20} />
            {!collapsed && <span>Inventario</span>}
          </NavLink>
        )}

        {/* Ventas (Submenu) */}
        {canAccess('ventas') && (
          <div>
            <div
              className={`sidebar-link ${(salesOpen && !collapsed) ? 'active' : ''}`}
              onClick={() => !collapsed && setSalesOpen(!salesOpen)}
            >
              <ShoppingCart size={20} />
              {!collapsed && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <span>Ventas</span>
                  {salesOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
              )}
            </div>

            {salesOpen && !collapsed && (
              <div className="sidebar-submenu">
                <NavLink to="/ventas/nueva" className={navLinkClass}>
                  <PlusCircle size={16} />
                  <span>Nueva Venta</span>
                </NavLink>
                <NavLink to="/ventas" className={navLinkClass} end>
                  <History size={16} />
                  <span>Historial</span>
                </NavLink>
              </div>
            )}
          </div>
        )}

        {/* Compras (Submenu) */}
        {canAccess('compras') && (
          <div>
            <div
              className={`sidebar-link ${(purchasesOpen && !collapsed) ? 'active' : ''}`}
              onClick={() => !collapsed && setPurchasesOpen(!purchasesOpen)}
            >
              <Truck size={20} />
              {!collapsed && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <span>Compras</span>
                  {purchasesOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
              )}
            </div>

            {purchasesOpen && !collapsed && (
              <div className="sidebar-submenu">
                <NavLink to="/compras/nueva" className={navLinkClass}>
                  <PlusCircle size={16} />
                  <span>Nueva Compra</span>
                </NavLink>
                <NavLink to="/compras" className={navLinkClass} end>
                  <History size={16} />
                  <span>Historial</span>
                </NavLink>
              </div>
            )}
          </div>
        )}

        {/* Proveedores */}
        {canAccess('proveedores') && (
          <NavLink to="/proveedores" className={navLinkClass}>
            <Truck size={20} />
            {!collapsed && <span>Proveedores</span>}
          </NavLink>
        )}

        {/* Usuarios (Solo Admin) */}
        {canAccess('usuarios') && (
          <NavLink to="/usuarios" className={navLinkClass}>
            <UsersIcon size={20} />
            {!collapsed && <span>Usuarios</span>}
          </NavLink>
        )}

        {/* Reportes (Solo Admin) */}
        {canAccess('reportes') && (
          <NavLink to="/reportes" className={navLinkClass}>
            <TrendingUp size={20} />
            {!collapsed && <span>Reportes</span>}
          </NavLink>
        )}
      </div>

      {/* Log Out button in sidebar */}
      <div style={{ padding: '1rem 0.5rem', borderTop: '1px solid var(--border-color)' }}>
        <div
          className="sidebar-link"
          onClick={logout}
          style={{ color: 'var(--danger)', cursor: 'pointer' }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--danger-light)';
            e.currentTarget.style.color = 'var(--danger-hover)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = 'var(--danger)';
          }}
        >
          <LogOut size={20} />
          {!collapsed && <span>Cerrar Sesión</span>}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
