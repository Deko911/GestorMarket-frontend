// src/pages/Productos.jsx
import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Plus, Edit2, Trash2, ShieldAlert } from 'lucide-react';
import { productoService } from '../services/productoService';
import { categoriaService } from '../services/categoriaService';
import { formatCurrency } from '../utils/formatCurrency';
import Table from '../components/Table';
import SearchBar from '../components/SearchBar';
import Pagination from '../components/Pagination';
import ConfirmDialog from '../components/ConfirmDialog';
import { usePagination } from '../hooks/usePagination';

const Productos = () => {
  const navigate = useNavigate();

  // Data states
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter states
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [stockFilter, setStockFilter] = useState('all'); // all, low, out

  // Dialog states
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [dialogError, setDialogError] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const prods = await productoService.getProductos();
      const cats = await categoriaService.getCategorias();
      setProductos(prods);
      setCategorias(cats);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter logic
  const filteredProductos = productos.filter((prod) => {
    const matchesSearch =
      prod.nombre.toLowerCase().includes(search.toLowerCase()) ||
      prod.codigo.includes(search);

    const matchesCategory = categoryFilter === '' || prod.categoriaId === categoryFilter;

    let matchesStock = true;
    if (stockFilter === 'out') {
      matchesStock = prod.stock === 0;
    } else if (stockFilter === 'low') {
      matchesStock = prod.stock > 0 && prod.stock <= prod.stockMinimo;
    }

    return matchesSearch && matchesCategory && matchesStock;
  });

  // Pagination hook
  const pagination = usePagination(filteredProductos, 8);

  // Handle Delete trigger
  const handleDeleteClick = (id) => {
    setDeleteId(id);
    setDialogError('');
    setShowConfirm(true);
  };

  // Perform deletion
  const handleDeleteConfirm = async () => {
    setDeleteLoading(true);
    setDialogError('');
    try {
      await productoService.deleteProducto(deleteId);
      // Reload lists
      await loadData();
      setShowConfirm(false);
      setDeleteId(null);
    } catch (err) {
      // Set the error directly in the message
      setDialogError(err.message || 'Error al eliminar el producto.');
    } finally {
      setDeleteLoading(false);
    }
  };

  const getCategoryName = (catId) => {
    const cat = categorias.find((c) => c.id === catId);
    return cat ? cat.nombre : 'Sin Categoría';
  };

  return (
    <div className="page-container animate-fade">
      <div className="page-header">
        <div>
          <h1 className="page-title">Gestión de Productos</h1>
          <p className="page-subtitle">Administre el catálogo general de inventario, precios y existencias</p>
        </div>
        <NavLink to="/productos/crear" className="btn btn-primary btn-sm">
          <Plus size={16} /> Crear Producto
        </NavLink>
      </div>

      {/* Filters Area */}
      <div className="table-filters glass-panel" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
        <SearchBar
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nombre o código..."
        />

        <div className="filters-actions">
          {/* Category Filter */}
          <select
            className="filter-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">Todas las Categorías</option>
            {categorias.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.nombre}
              </option>
            ))}
          </select>

          {/* Stock Filter */}
          <select
            className="filter-select"
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
          >
            <option value="all">Todos los Stocks</option>
            <option value="low">Bajo Stock</option>
            <option value="out">Agotados</option>
          </select>
        </div>
      </div>

      {/* Products Table */}
      <Table
        headers={[
          { label: 'Código', style: { width: '120px' } },
          { label: 'Nombre' },
          { label: 'Categoría' },
          { label: 'Precio Venta', style: { width: '130px', textAlign: 'right' } },
          { label: 'Stock', style: { width: '100px', textAlign: 'center' } },
          { label: 'Estado', style: { width: '100px', textAlign: 'center' } },
          { label: 'Acciones', style: { width: '110px', textAlign: 'center' } }
        ]}
        items={pagination.currentItems}
        loading={loading}
        emptyMessage="No se encontraron productos en el catálogo."
        renderRow={(prod) => {
          const isLow = prod.stock > 0 && prod.stock <= prod.stockMinimo;
          const isOut = prod.stock === 0;
          
          let stockBadge = <span className="badge badge-success">{prod.stock} uds</span>;
          if (isOut) {
            stockBadge = <span className="badge badge-danger">Agotado</span>;
          } else if (isLow) {
            stockBadge = <span className="badge badge-warning">Bajo Stock ({prod.stock})</span>;
          }

          return (
            <tr key={prod.id}>
              <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{prod.codigo}</td>
              <td style={{ fontWeight: 500 }}>{prod.nombre}</td>
              <td>{getCategoryName(prod.categoriaId)}</td>
              <td style={{ textAlign: 'right', fontWeight: 600 }}>{formatCurrency(prod.precioVenta)}</td>
              <td style={{ textAlign: 'center' }}>{stockBadge}</td>
              <td style={{ textAlign: 'center' }}>
                <span className={`badge ${prod.estado === 'Activo' ? 'badge-success' : 'badge-danger'}`}>
                  {prod.estado}
                </span>
              </td>
              <td>
                <div className="table-actions" style={{ justifyContent: 'center' }}>
                  <button
                    className="btn btn-secondary btn-icon"
                    onClick={() => navigate(`/productos/editar/${prod.id}`)}
                    title="Editar producto"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    className="btn btn-danger btn-icon"
                    onClick={() => handleDeleteClick(prod.id)}
                    title="Eliminar producto"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </td>
            </tr>
          );
        }}
      />

      {/* Pagination Controls */}
      <Pagination paginationHelper={pagination} />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleDeleteConfirm}
        loading={deleteLoading}
        title="¿Eliminar Producto?"
        message={dialogError || "¿Está seguro de que desea eliminar este producto del catálogo?"}
        confirmText={dialogError ? "Aceptar" : "Eliminar"}
        variant={dialogError ? "primary" : "danger"}
        onConfirm={dialogError ? () => setShowConfirm(false) : handleDeleteConfirm}
      />
    </div>
  );
};

export default Productos;
