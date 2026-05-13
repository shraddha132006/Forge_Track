import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { AlertCircle, UserPlus, LogIn } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const Login = () => {
  const [mode, setMode] = useState('signin');
  const [role, setRole] = useState('mentor');

  const [email, setEmail] = useState('');
  const [usn, setUsn] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  const { session, user } = useAuth();

  // Handle navigation after successful login
  useEffect(() => {
    console.log('SESSION:', session);
    console.log('USER:', user);

    if (session && user) {
      const userRole = user.user_metadata?.role;

      const defaultRoute =
        userRole === 'mentor'
          ? '/dashboard'
          : '/me/attendance';

      const target =
        location.state?.from?.pathname || defaultRoute;

      console.log('Navigating to:', target);

      navigate(target, { replace: true });
    }
  }, [session, user]);

  const handleAuth = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError(null);

    // Generate email for students
    const finalEmail =
      role === 'mentor'
        ? email.trim()
        : `${usn.toUpperCase()}@student.com`;

    try {
      // ================= SIGN IN =================
      if (mode === 'signin') {
        console.log('STARTING LOGIN');

        const { data, error: authError } =
          await supabase.auth.signInWithPassword({
            email: finalEmail,
            password,
          });

        console.log('LOGIN DATA:', data);
        console.log('LOGIN ERROR:', authError);
        console.log('SESSION:', data?.session);
        console.log('USER:', data?.user);

        if (authError) {
          throw authError;
        }

        console.log('LOGIN SUCCESS');
      }

      // ================= SIGN UP =================
      else {
        console.log('STARTING SIGNUP');

        const { data, error: authError } =
          await supabase.auth.signUp({
            email: finalEmail,
            password,
            options: {
              data: {
                role,
                display_name:
                  role === 'mentor'
                    ? displayName
                    : usn.toUpperCase(),
              },
            },
          });

        console.log('SIGNUP DATA:', data);
        console.log('SIGNUP ERROR:', authError);

        if (authError) {
          throw authError;
        }

        console.log('SIGNUP SUCCESS');

        alert(
          'Signup successful! You can now sign in.'
        );

        setMode('signin');
      }
    } catch (err) {
      console.error('AUTH ERROR:', err);

      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-void flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-accent-glow/10 blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-[440px] z-10">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 bg-accent-glow rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-accent-glow/20">
            <span className="text-fg-primary font-bold text-2xl">
              F
            </span>
          </div>

          <h1 className="text-display-sm">
            ForgeTrack
          </h1>

          <p className="text-fg-tertiary mt-2">
            Attendance & Materials Tracker
          </p>
        </div>

        {/* Card */}
        <div className="card-glass p-10 space-y-8">

          {/* Toggle */}
          <div className="flex bg-surface-inset p-1.5 rounded-xl border border-border-default">
            <button
              type="button"
              onClick={() => setMode('signin')}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                mode === 'signin'
                  ? 'bg-surface-raised text-fg-primary shadow-sm'
                  : 'text-fg-tertiary hover:text-fg-secondary'
              }`}
            >
              Sign In
            </button>

            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                mode === 'signup'
                  ? 'bg-surface-raised text-fg-primary shadow-sm'
                  : 'text-fg-tertiary hover:text-fg-secondary'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Role */}
          <div className="flex justify-center gap-8 border-b border-border-subtle pb-4">
            <button
              type="button"
              onClick={() => setRole('mentor')}
              className={`text-sm font-bold tracking-widest uppercase transition-colors ${
                role === 'mentor'
                  ? 'text-accent-glow'
                  : 'text-fg-tertiary'
              }`}
            >
              Mentor
            </button>

            <button
              type="button"
              onClick={() => setRole('student')}
              className={`text-sm font-bold tracking-widest uppercase transition-colors ${
                role === 'student'
                  ? 'text-accent-glow'
                  : 'text-fg-tertiary'
              }`}
            >
              Student
            </button>
          </div>

          {/* Form */}
          <form
            onSubmit={handleAuth}
            className="space-y-6"
          >
            {/* Error */}
            {error && (
              <div className="bg-danger-bg border border-danger-border p-3 rounded-lg flex items-start gap-3">
                <AlertCircle
                  size={18}
                  className="text-danger mt-0.5"
                />

                <p className="text-body-sm text-danger">
                  {error}
                </p>
              </div>
            )}

            <div className="space-y-4">

              {/* Mentor Signup Name */}
              {mode === 'signup' &&
                role === 'mentor' && (
                  <div className="space-y-2">
                    <label className="text-label text-fg-secondary">
                      Full Name
                    </label>

                    <input
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) =>
                        setDisplayName(e.target.value)
                      }
                      placeholder="Enter your name"
                      className="w-full bg-surface-inset border border-border-default rounded-md px-4 py-3 text-sm focus:outline-none focus:border-accent-glow transition-all"
                    />
                  </div>
                )}

              {/* Mentor Email */}
              {role === 'mentor' ? (
                <div className="space-y-2">
                  <label className="text-label text-fg-secondary">
                    Email Address
                  </label>

                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) =>
                      setEmail(e.target.value)
                    }
                    placeholder="name@example.com"
                    className="w-full bg-surface-inset border border-border-default rounded-md px-4 py-3 text-sm focus:outline-none focus:border-accent-glow transition-all"
                  />
                </div>
              ) : (
                /* Student USN */
                <div className="space-y-2">
                  <label className="text-label text-fg-secondary">
                    USN
                  </label>

                  <input
                    type="text"
                    required
                    value={usn}
                    onChange={(e) =>
                      setUsn(e.target.value)
                    }
                    placeholder="e.g. 4SH24CS001"
                    className="w-full bg-surface-inset border border-border-default rounded-md px-4 py-3 text-sm focus:outline-none focus:border-accent-glow transition-all font-mono"
                  />
                </div>
              )}

              {/* Password */}
              <div className="space-y-2">
                <label className="text-label text-fg-secondary">
                  Password
                </label>

                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  placeholder="••••••••"
                  className="w-full bg-surface-inset border border-border-default rounded-md px-4 py-3 text-sm focus:outline-none focus:border-accent-glow transition-all"
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-fg-primary text-void h-12 rounded-md font-bold text-sm flex items-center justify-center gap-2 hover:bg-fg-primary/90 transition-all disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-void border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  {mode === 'signin' ? (
                    <LogIn size={18} />
                  ) : (
                    <UserPlus size={18} />
                  )}

                  {mode === 'signin'
                    ? 'Sign In'
                    : 'Create Account'}
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;