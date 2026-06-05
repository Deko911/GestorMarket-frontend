// src/components/Loader.jsx
import React from 'react';

const Loader = ({ fullPage = false, size = 'md', message = 'Cargando...' }) => {
  const sizeClasses = {
    sm: 'width: 24px; height: 24px; border-width: 2px;',
    md: 'width: 48px; height: 48px; border-width: 4px;',
    lg: 'width: 72px; height: 72px; border-width: 6px;'
  };

  const loaderStyle = `
    border: 4px solid var(--border-color);
    border-top-color: var(--primary);
    border-radius: 50%;
    animation: spin 1s linear infinite;
    ${sizeClasses[size]}
  `;

  // Inline styles for convenience to ensure it works instantly, or we can use custom classes
  return (
    <div
      style={
        fullPage
          ? {
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(15, 23, 42, 0.4)',
              backdropFilter: 'blur(8px)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 9999,
              color: '#ffffff'
            }
          : {
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              padding: '2rem',
              color: 'var(--text-secondary)'
            }
      }
    >
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
      <div style={{
        border: '4px solid var(--border-color)',
        borderTopColor: 'var(--primary)',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
        width: size === 'sm' ? '24px' : size === 'lg' ? '64px' : '40px',
        height: size === 'sm' ? '24px' : size === 'lg' ? '64px' : '40px',
        borderWidth: size === 'sm' ? '2.5px' : '4px'
      }} />
      {message && (
        <span
          style={{
            marginTop: '1rem',
            fontSize: '0.875rem',
            fontWeight: 500,
            fontFamily: 'var(--font-sans)',
            color: fullPage ? '#ffffff' : 'var(--text-secondary)'
          }}
        >
          {message}
        </span>
      )}
    </div>
  );
};

export default Loader;
