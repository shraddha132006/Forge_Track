import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const Forbidden = () => {
  const navigate = useNavigate();
  const { isMentor, isStudent } = useAuth();

  const handleGoHome = () => {
    if (isMentor) navigate('/dashboard');
    else if (isStudent) navigate('/me/attendance');
    else navigate('/login');
  };

  return (
    <div className="min-h-screen bg-void flex items-center justify-center p-6 text-center">
      <div className="max-w-md space-y-8">
        <div className="w-20 h-20 bg-danger-bg border border-danger-border rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-danger/20">
          <ShieldAlert size={40} className="text-danger" />
        </div>
        
        <div className="space-y-4">
          <h1 className="text-display-sm text-fg-primary">Access Denied</h1>
          <p className="text-body-lg text-fg-secondary">
            You don't have permission to access this page. This area is restricted to specific roles.
          </p>
        </div>

        <button
          onClick={handleGoHome}
          className="inline-flex items-center gap-2 bg-surface-raised text-fg-primary border border-border-default px-6 py-3 rounded-md font-semibold text-sm hover:bg-surface transition-all group"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          Back to Safety
        </button>
      </div>
    </div>
  );
};

export default Forbidden;
