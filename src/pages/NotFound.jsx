// src/pages/NotFound.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import Button from '../components/Button';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '80vh',
        textAlign: 'center',
        padding: '2rem'
      }}
    >
      <div
        className="glass-panel"
        style={{
          maxWidth: '480px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1.5rem',
          padding: '3rem'
        }}
      >
        <div
          style={{
            backgroundColor: 'var(--danger-light)',
            color: 'var(--danger)',
            padding: '1rem',
            borderRadius: 'var(--radius-full)',
            display: 'inline-flex'
          }}
        >
          <AlertCircle size={48} />
        </div>

        <div>
          <h1 style={{ fontSize: '2rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
            404 - No Encontrado
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
            La página que busca no existe, se ha movido o no dispone de los permisos necesarios para visualizarla.
          </p>
        </div>

        <Button variant="primary" onClick={() => navigate('/')}>
          Volver al Inicio
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
