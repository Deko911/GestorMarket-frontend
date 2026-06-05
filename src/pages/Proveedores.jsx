// src/pages/Proveedores.jsx
import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Save } from 'lucide-react';
import { proveedorService } from '../services/proveedorService';
import Table from '../components/Table';
import SearchBar from '../components/SearchBar';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Button from '../components/Button';
import ConfirmDialog from '../components/ConfirmDialog';
import { usePagination } from '../hooks/usePagination';
import { validateRequired } from '../utils/validators';

const Proveedores = () => {
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal / Form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('Nuevo Proveedor');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ nombre: '', contacto: '', telefono: '', email: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [generalError, setGeneralError] = useState('');

  // Delete states
  const [deleteId, setDeleteId] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const loadProveedores = async () => {
    setLoading(true);
    try {
      const data = await proveedorService.getProveedores();
      setProveedores(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProveedores();
  }, []);

  const filtered = proveedores.filter((p) =>
    p.nombre.toLowerCase().includes(search.toLowerCase()) ||
    p.contacto.toLowerCase().includes(search.toLowerCase()) ||
    p.telefono.includes(search) ||
    p.email.toLowerCase().includes(search.toLowerCase())
  );

  const pagination = usePagination(filtered, 8);

  const handleOpenNew = () => {
    setModalTitle('Nuevo Proveedor');
    setEditingId(null);
    setForm({ nombre: '', contacto: '', telefono: '', email: '' });
    setErrors({});
    setGeneralError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (prov) => {
    setModalTitle('Editar Proveedor');
    setEditingId(prov.id);
    setForm({
      nombre: prov.nombre,
      contacto: prov.contacto,
      telefono: prov.telefono,
      email: prov.email
    });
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

    const nameErr = validateRequired(form.nombre, 'Nombre / Razón Social');
    if (nameErr) {
      setErrors({ nombre: nameErr });
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await proveedorService.updateProveedor(editingId, form);
      } else {
        await proveedorService.createProveedor(form);
      }
      await loadProveedores();
      setIsModalOpen(false);
    } catch (err) {
      setGeneralError(err.message || 'Error al guardar el proveedor.');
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
      await proveedorService.deleteProveedor(deleteId);
      await loadProveedores();
      setShowConfirm(false);
      setDeleteId(null);
    } catch (err) {
      setDeleteError(err.message || 'Error al eliminar el proveedor.');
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
          <h1 className="page-title">Gestión de Proveedores</h1>
          <p className="page-subtitle">Administre la lista de socios comerciales y sus datos de contacto</p>
        </div>
        <Button variant="primary" size="sm" onClick={handleOpenNew} icon={Plus}>
          Registrar Proveedor
        </Button>
      </div>

      {/* Filter */}
      <div className="table-filters glass-panel" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
        <SearchBar
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar proveedor por nombre, contacto o teléfono..."
        />
      </div>

      {/* Table */}
      <Table
        headers={[
          { label: 'Nombre / Razón Social', style: { width: '250px' } },
          { label: 'Contacto Directo', style: { width: '180px' } },
          { label: 'Teléfono', style: { width: '120px' } },
          { label: 'Correo Electrónico' },
          { label: 'Acciones', style: { width: '120px', textAlign: 'center' } }
        ]}
        items={pagination.currentItems}
        loading={loading}
        emptyMessage="No se registraron proveedores."
        renderRow={(prov) => (
          <tr key={prov.id}>
            <td style={{ fontWeight: 600 }}>{prov.nombre}</td>
            <td>{prov.contacto || '-'}</td>
            <td style={{ fontFamily: 'monospace' }}>{prov.telefono || '-'}</td>
            <td>{prov.email || '-'}</td>
            <td>
              <div className="table-actions" style={{ justifyContent: 'center' }}>
                <button
                  className="btn btn-secondary btn-icon"
                  onClick={() => handleOpenEdit(prov)}
                  title="Editar proveedor"
                >
                  <Edit2 size={14} />
                </button>
                <button
                  className="btn btn-danger btn-icon"
                  onClick={() => handleDeleteClick(prov.id)}
                  title="Eliminar proveedor"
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
            label="Nombre / Razón Social"
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            placeholder="Ej. Distribuidora Central..."
            error={errors.nombre}
            disabled={saving}
            required
          />

          <Input
            label="Persona de Contacto"
            name="contacto"
            value={form.contacto}
            onChange={handleChange}
            placeholder="Ej. Juan Pérez"
            disabled={saving}
          />

          <div className="form-row" style={{ marginTop: '0.5rem' }}>
            <Input
              label="Teléfono de Contacto"
              name="telefono"
              value={form.telefono}
              onChange={handleChange}
              placeholder="Ej. 987654321"
              disabled={saving}
            />

            <Input
              label="Correo Electrónico"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Ej. ventas@central.com"
              disabled={saving}
            />
          </div>
        </form>
      </Modal>

      {/* Confirm Deletion */}
      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleDeleteConfirm}
        loading={deleteLoading}
        title="¿Eliminar Proveedor?"
        message={deleteError || "¿Está seguro de que desea eliminar este proveedor?"}
        confirmText={deleteError ? "Aceptar" : "Eliminar"}
        variant={deleteError ? "primary" : "danger"}
        onConfirm={deleteError ? () => setShowConfirm(false) : handleDeleteConfirm}
      />
    </div>
  );
};

export default Proveedores;
