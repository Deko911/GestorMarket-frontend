// src/pages/Usuarios.jsx
import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Save } from 'lucide-react';
import { authService } from '../services/authService';
import Table from '../components/Table';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Button from '../components/Button';
import ConfirmDialog from '../components/ConfirmDialog';
import { usePagination } from '../hooks/usePagination';
import { validateRequired, validateEmail } from '../utils/validators';

const Usuarios = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal / Form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('Nuevo Usuario');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ nombre: '', email: '', rol: 'empleado', estado: 'Activo', clave: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [generalError, setGeneralError] = useState('');

  // Delete states
  const [deleteId, setDeleteId] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const loadUsuarios = async () => {
    setLoading(true);
    try {
      const data = await authService.getUsers();
      setUsuarios(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsuarios();
  }, []);

  const pagination = usePagination(usuarios, 8);

  const handleOpenNew = () => {
    setModalTitle('Nuevo Usuario');
    setEditingId(null);
    setForm({ nombre: '', email: '', rol: 'empleado', estado: 'Activo', clave: '' });
    setErrors({});
    setGeneralError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (user) => {
    setModalTitle('Editar Usuario');
    setEditingId(user.id);
    setForm({
      nombre: user.nombre,
      email: user.email,
      rol: user.rol,
      estado: user.estado,
      clave: '' // Keep empty to prevent showing hashed or plaintext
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

    const formErrors = {
      nombre: validateRequired(form.nombre, 'Nombre completo'),
      email: validateEmail(form.email),
      // Require password only on creation
      clave: !editingId ? validateRequired(form.clave, 'Contraseña') : null
    };

    const activeErrors = Object.keys(formErrors).reduce((acc, key) => {
      if (formErrors[key]) acc[key] = formErrors[key];
      return acc;
    }, {});

    if (Object.keys(activeErrors).length > 0) {
      setErrors(activeErrors);
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        // Exclude blank password on update
        const payload = { ...form };
        if (!payload.clave) delete payload.clave;
        await authService.updateUser(editingId, payload);
      } else {
        await authService.createUser(form);
      }
      await loadUsuarios();
      setIsModalOpen(false);
    } catch (err) {
      setGeneralError(err.message || 'Error al guardar el usuario.');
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
      await authService.deleteUser(deleteId);
      await loadUsuarios();
      setShowConfirm(false);
      setDeleteId(null);
    } catch (err) {
      setDeleteError(err.message || 'Error al eliminar el usuario.');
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
          <h1 className="page-title">Personal y Usuarios</h1>
          <p className="page-subtitle">Administre los accesos del personal de caja y gerencia al sistema</p>
        </div>
        <Button variant="primary" size="sm" onClick={handleOpenNew} icon={Plus}>
          Nuevo Colaborador
        </Button>
      </div>

      {/* Table */}
      <Table
        headers={[
          { label: 'Nombre Completo' },
          { label: 'Correo Electrónico', style: { width: '250px' } },
          { label: 'Rol de Sistema', style: { width: '150px', textAlign: 'center' } },
          { label: 'Estado', style: { width: '120px', textAlign: 'center' } },
          { label: 'Acciones', style: { width: '120px', textAlign: 'center' } }
        ]}
        items={pagination.currentItems}
        loading={loading}
        emptyMessage="No se registraron colaboradores en el sistema."
        renderRow={(user) => (
          <tr key={user.id}>
            <td style={{ fontWeight: 600 }}>{user.nombre}</td>
            <td style={{ color: 'var(--text-secondary)' }}>{user.email}</td>
            <td style={{ textAlign: 'center' }}>
              <span className={`badge ${user.rol === 'admin' ? 'badge-success' : 'badge-info'}`}>
                {user.rol === 'admin' ? 'Administrador' : 'Empleado'}
              </span>
            </td>
            <td style={{ textAlign: 'center' }}>
              <span className={`badge ${user.estado === 'Activo' ? 'badge-success' : 'badge-danger'}`}>
                {user.estado}
              </span>
            </td>
            <td>
              <div className="table-actions" style={{ justifyContent: 'center' }}>
                <button
                  className="btn btn-secondary btn-icon"
                  onClick={() => handleOpenEdit(user)}
                  title="Editar colaborador"
                >
                  <Edit2 size={14} />
                </button>
                <button
                  className="btn btn-danger btn-icon"
                  onClick={() => handleDeleteClick(user.id)}
                  title="Eliminar colaborador"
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
            label="Nombre Completo"
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            placeholder="Ej. Juan Pérez..."
            error={errors.nombre}
            disabled={saving}
            required
          />

          <Input
            label="Correo Electrónico (Acceso)"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Ej. juan@gestormarket.com"
            error={errors.email}
            disabled={saving}
            required
          />

          <div className="form-row" style={{ marginTop: '0.5rem' }}>
            <Input
              label="Rol"
              name="rol"
              type="select"
              value={form.rol}
              onChange={handleChange}
              options={[
                { value: 'admin', label: 'Administrador' },
                { value: 'empleado', label: 'Empleado' }
              ]}
              disabled={saving}
            />

            <Input
              label="Estado de cuenta"
              name="estado"
              type="select"
              value={form.estado}
              onChange={handleChange}
              options={[
                { value: 'Activo', label: 'Activo' },
                { value: 'Inactivo', label: 'Inactivo' }
              ]}
              disabled={saving}
            />
          </div>

          <Input
            label={editingId ? "Contraseña (Dejar vacío para mantener actual)" : "Contraseña"}
            name="clave"
            type="password"
            value={form.clave}
            onChange={handleChange}
            placeholder="••••••••"
            error={errors.clave}
            disabled={saving}
            required={!editingId}
          />
        </form>
      </Modal>

      {/* Confirm Deletion */}
      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleDeleteConfirm}
        loading={deleteLoading}
        title="¿Eliminar Colaborador?"
        message={deleteError || "¿Está seguro de que desea eliminar a este colaborador del sistema?"}
        confirmText={deleteError ? "Aceptar" : "Eliminar"}
        variant={deleteError ? "primary" : "danger"}
        onConfirm={deleteError ? () => setShowConfirm(false) : handleDeleteConfirm}
      />
    </div>
  );
};

export default Usuarios;
