// src/pages/Categorias.jsx
import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Save } from 'lucide-react';
import { categoriaService } from '../services/categoriaService';
import Table from '../components/Table';
import SearchBar from '../components/SearchBar';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Button from '../components/Button';
import ConfirmDialog from '../components/ConfirmDialog';
import { usePagination } from '../hooks/usePagination';
import { validateRequired } from '../utils/validators';

const Categorias = () => {
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal / Form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('Nueva Categoría');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ nombre: '', descripcion: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [generalError, setGeneralError] = useState('');

  // Delete states
  const [deleteId, setDeleteId] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const loadCategorias = async () => {
    setLoading(true);
    try {
      const data = await categoriaService.getCategorias();
      setCategorias(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategorias();
  }, []);

  const filtered = categorias.filter((c) =>
    c.nombre.toLowerCase().includes(search.toLowerCase()) ||
    c.descripcion.toLowerCase().includes(search.toLowerCase())
  );

  const pagination = usePagination(filtered, 8);

  const handleOpenNew = () => {
    setModalTitle('Nueva Categoría');
    setEditingId(null);
    setForm({ nombre: '', descripcion: '' });
    setErrors({});
    setGeneralError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cat) => {
    setModalTitle('Editar Categoría');
    setEditingId(cat.id);
    setForm({ nombre: cat.nombre, descripcion: cat.descripcion });
    setErrors({});
    setGeneralError('');
    setIsModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setGeneralError('');

    const nameErr = validateRequired(form.nombre, 'Nombre');
    if (nameErr) {
      setErrors({ nombre: nameErr });
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await categoriaService.updateCategoria(editingId, form);
      } else {
        await categoriaService.createCategoria(form);
      }
      await loadCategorias();
      setIsModalOpen(false);
    } catch (err) {
      setGeneralError(err.message || 'Error al guardar la categoría.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (id) => {
    setDeleteId(id);
    setDeleteError('');
    setShowConfirm(true);
  };

  const handleDeleteConfirm = async () => {
    setDeleteLoading(true);
    setDeleteError('');
    try {
      await categoriaService.deleteCategoria(deleteId);
      await loadCategorias();
      setShowConfirm(false);
      setDeleteId(null);
    } catch (err) {
      setDeleteError(err.message || 'Error al eliminar la categoría.');
    } finally {
      setDeleteLoading(false);
    }
  };

  const modalFooter = (
    <>
      <Button variant="secondary" onClick={() => setIsModalOpen(false)} disabled={saving}>
        Cancelar
      </Button>
      <Button variant="primary" onClick={handleSave} loading={saving} icon={Save}>
        Guardar
      </Button>
    </>
  );

  return (
    <div className="page-container animate-fade">
      <div className="page-header">
        <div>
          <h1 className="page-title">Categorías de Productos</h1>
          <p className="page-subtitle">Organice el catálogo en categorías para facilitar su búsqueda y control de stock</p>
        </div>
        <Button variant="primary" size="sm" onClick={handleOpenNew} icon={Plus}>
          Nueva Categoría
        </Button>
      </div>

      {/* Filter */}
      <div className="table-filters glass-panel" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
        <SearchBar
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar categoría por nombre..."
        />
      </div>

      {/* Table */}
      <Table
        headers={[
          { label: 'Nombre', style: { width: '250px' } },
          { label: 'Descripción' },
          { label: 'Acciones', style: { width: '120px', textAlign: 'center' } }
        ]}
        items={pagination.currentItems}
        loading={loading}
        emptyMessage="No se registraron categorías."
        renderRow={(cat) => (
          <tr key={cat.id}>
            <td style={{ fontWeight: 600 }}>{cat.nombre}</td>
            <td style={{ color: 'var(--text-secondary)' }}>{cat.descripcion || '-'}</td>
            <td>
              <div className="table-actions" style={{ justifyContent: 'center' }}>
                <button
                  className="btn btn-secondary btn-icon"
                  onClick={() => handleOpenEdit(cat)}
                  title="Editar categoría"
                >
                  <Edit2 size={14} />
                </button>
                <button
                  className="btn btn-danger btn-icon"
                  onClick={() => handleDeleteClick(cat.id)}
                  title="Eliminar categoría"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </td>
          </tr>
        )}
      />

      <Pagination paginationHelper={pagination} />

      {/* Edit/Create Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={modalTitle} footer={modalFooter}>
        {generalError && (
          <div
            style={{
              backgroundColor: 'var(--danger-light)',
              color: 'var(--danger-hover)',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.875rem',
              fontWeight: 500,
              marginBottom: '1.5rem',
              border: '1px solid rgba(244, 63, 94, 0.2)'
            }}
          >
            {generalError}
          </div>
        )}

        <form onSubmit={handleSave}>
          <Input
            label="Nombre de la categoría"
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            placeholder="Ej. Bebidas, Limpieza..."
            error={errors.nombre}
            disabled={saving}
            required
          />

          <Input
            label="Descripción"
            name="descripcion"
            type="textarea"
            value={form.descripcion}
            onChange={handleChange}
            placeholder="Describa el tipo de productos en esta categoría..."
            disabled={saving}
          />
        </form>
      </Modal>

      {/* Confirm Deletion */}
      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleDeleteConfirm}
        loading={deleteLoading}
        title="¿Eliminar Categoría?"
        message={deleteError || "¿Está seguro de que desea eliminar esta categoría?"}
        confirmText={deleteError ? "Aceptar" : "Eliminar"}
        variant={deleteError ? "primary" : "danger"}
        onConfirm={deleteError ? () => setShowConfirm(false) : handleDeleteConfirm}
      />
    </div>
  );
};

export default Categorias;
