// src/layouts/AuthLayout.jsx
import React from 'react';
import { useTheme } from '../contexts/ThemeContext';

const AuthLayout = ({ children }) => {
  const { theme } = useTheme();

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: theme === 'dark' 
          ? 'linear-gradient(135deg, #0b0f19 0%, #1a1b35 100%)' 
          : 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)',
        padding: '1rem',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Decorative Blur Spheres for Premium Aesthetics */}
      <div
        style={{
          position: 'absolute',
          width: '300px',
          height: '300px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, var(--primary) 0%, rgba(99, 102, 241, 0) 70%)',
          top: '-10%',
          right: '-5%',
          opacity: theme === 'dark' ? 0.15 : 0.1,
          filter: 'blur(40px)',
          pointerEvents: 'none'
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: '350px',
          height: '350px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, var(--info) 0%, rgba(14, 165, 233, 0) 70%)',
          bottom: '-10%',
          left: '-5%',
          opacity: theme === 'dark' ? 0.15 : 0.1,
          filter: 'blur(40px)',
          pointerEvents: 'none'
        }}
      />

      <div className="animate-scale" style={{ position: 'relative', zIndex: 1, width: '100%', display: 'flex', justifyContent: 'center' }}>
        {children}
      </div>
    </div>
  );
};

export default AuthLayout;
