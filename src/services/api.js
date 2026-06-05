// src/services/api.js

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const apiClient = async (path, options = {}) => {
  const session = localStorage.getItem('gestormarket_session');
  const token = session ? JSON.parse(session).token : null;

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorMessage = `HTTP Error ${response.status}`;
    try {
      const errData = await response.json();
      errorMessage = errData.message || errorMessage;
    } catch (e) {
      // Ignored
    }
    throw new Error(errorMessage);
  }

  try {
    const resData = await response.json();
    if (resData && typeof resData === 'object' && 'data' in resData) {
      return resData.data;
    }
    return resData;
  } catch (e) {
    return null;
  }
};

export const simulateDelay = () => {
  return new Promise((resolve) => setTimeout(resolve, 50));
};

// Helper for unique ID generation (if still needed by legacy client code)
export const generateUUID = (prefix = '') => {
  return `${prefix}-${Math.random().toString(36).substr(2, 9)}`;
};
