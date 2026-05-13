import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const RoleGuard = ({ children, allowedRole }) => {
  const { user, loading } = useAuth();

  if (loading) return null; // Or a smaller loading skeleton

  if (!user || user.role !== allowedRole) {
    console.warn(`RoleGuard: Expected ${allowedRole} but user is missing or role mismatched. Navigating to /403.`);
    return <Navigate to="/403" replace />;
  }

  return children;
};

export default RoleGuard;
