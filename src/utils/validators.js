// src/utils/validators.js

export const validateEmail = (email) => {
  if (!email) return 'El correo electrónico es requerido.';
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(email)) return 'El formato del correo electrónico no es válido.';
  return null;
};

export const validateRequired = (value, fieldName) => {
  if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) {
    return `El campo "${fieldName}" es obligatorio.`;
  }
  return null;
};

export const validateMinLength = (value, min, fieldName) => {
  if (!value || value.length < min) {
    return `El campo "${fieldName}" debe tener al menos ${min} caracteres.`;
  }
  return null;
};

export const validatePositiveNumber = (value, fieldName, allowZero = false) => {
  const num = parseFloat(value);
  if (isNaN(num)) {
    return `El campo "${fieldName}" debe ser un número válido.`;
  }
  if (allowZero && num < 0) {
    return `El campo "${fieldName}" no puede ser menor a 0.`;
  }
  if (!allowZero && num <= 0) {
    return `El campo "${fieldName}" debe ser mayor a 0.`;
  }
  return null;
};
