// src/pages/Login.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Input from '../components/Input';
import Button from '../components/Button';
import { validateEmail, validateRequired } from '../utils/validators';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [generalError, setGeneralError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError('');
    
    // Validations
    const emailErr = validateEmail(email);
    const passErr = validateRequired(password, 'Contraseña');
    
    if (emailErr || passErr) {
      setErrors({
        email: emailErr,
        password: passErr
      });
      return;
    }
    
    setErrors({});
    setLoading(true);
    
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setGeneralError(err.message || 'Error al iniciar sesión. Intente de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card animate-scale">
      <div className="auth-header">
        <div className="auth-logo">GESTORMARKET</div>
        <h1 className="auth-title">Iniciar Sesión</h1>
        <p className="auth-subtitle">Acceda al panel de administración comercial</p>
      </div>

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

      <form onSubmit={handleSubmit}>
        <Input
          label="Correo Electrónico"
          name="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="ejemplo@gestormarket.com"
          error={errors.email}
          disabled={loading}
          required
        />

        <Input
          label="Contraseña"
          name="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          error={errors.password}
          disabled={loading}
          required
        />

        <div style={{ marginTop: '2rem' }}>
          <Button
            type="submit"
            variant="primary"
            loading={loading}
            style={{ width: '100%', padding: '0.875rem' }}
          >
            Ingresar al Sistema
          </Button>
        </div>
      </form>

      <div
        style={{
          marginTop: '2rem',
          textAlign: 'center',
          fontSize: '0.8125rem',
          color: 'var(--text-muted)'
        }}
      >
        <p>Credenciales de prueba:</p>
        <p style={{ marginTop: '0.25rem' }}>
          <strong>Admin:</strong> admin@gestormarket.com / admin123
        </p>
        <p style={{ marginTop: '0.125rem' }}>
          <strong>Empleado:</strong> empleado@gestormarket.com / empleado123
        </p>
      </div>
    </div>
  );
};

export default Login;
