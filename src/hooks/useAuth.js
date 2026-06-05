// src/hooks/useAuth.js
import { useAuthContext } from '../contexts/AuthContext';
import { hasPermission } from '../utils/permissions';

export const useAuth = () => {
  const auth = useAuthContext();

  const canAccess = (moduleName) => {
    if (!auth.user) return false;
    return hasPermission(auth.user.rol, moduleName);
  };

  return {
    ...auth,
    canAccess,
    rol: auth.user?.rol || null,
    nombre: auth.user?.nombre || ''
  };
};
