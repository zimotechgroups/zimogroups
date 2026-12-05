import React, { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/common/Button';
import { Logo } from '../../components/common/Logo';
import { SEO } from '../../components/common/SEO';
import { ShieldCheck, UserPlus, LogIn, KeyRound, Building2, Radio } from 'lucide-react';

export interface AdminLoginProps {
  defaultPortal?: 'estate' | 'networks';
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ defaultPortal }) => {
  const { user, isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Detect requested portal from query parameter, prop, or returnUrl
  const requestedPortal = (searchParams.get('portal') as 'estate' | 'networks') || defaultPortal;
  const paramReturnUrl = searchParams.get('returnUrl');
  const initialPortal = requestedPortal || (paramReturnUrl?.includes('/hr') || paramReturnUrl?.includes('/networks') ? 'networks' : 'estate');

  const [portal, setPortal] = useState<'estate' | 'networks'>(initialPortal);

  // Compute return target based on selected portal
  const effectiveReturnUrl =
    paramReturnUrl || (portal === 'estate' ? '/admin/estate' : '/admin/networks');

  // Mode: 'signin' | 'register'
  const [authMode, setAuthMode] = useState<'signin' | 'register'>('signin');

  // Sign In State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register State
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState<'estate_admin' | 'superadmin' | 'hr_admin'>(
    portal === 'estate' ? 'estate_admin' : 'hr_admin'
  );
  const [setupToken, setSetupToken] = useState('zimo-initial-setup-token-2026-secure');

  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Synchronize regRole default when switching portals
  useEffect(() => {
    setRegRole(portal === 'estate' ? 'estate_admin' : 'hr_admin');
  }, [portal]);

  // If already logged in, redirect
  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(effectiveReturnUrl, { replace: true });
    }
  }, [isAuthenticated, user, navigate, effectiveReturnUrl]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!email.trim() || !password) {
      setError('Please enter both your corporate email and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await login(email.trim(), password);
      if (!res.success) {
        setError(res.error || 'Authentication failed. Please verify your credentials.');
      } else {
        navigate(effectiveReturnUrl, { replace: true });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An unexpected error occurred during sign in.';
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!regName.trim() || !regEmail.trim() || !regPassword) {
      setError('Please complete all required fields (Name, Corporate Email, and Password).');
      return;
    }

    if (
      regPassword.length < 8 ||
      !/[A-Z]/.test(regPassword) ||
      !/[a-z]/.test(regPassword) ||
      !/[0-9]/.test(regPassword) ||
      !/[!@#$%^&*(),.?":{}|<>]/.test(regPassword)
    ) {
      setError(
        'Password complexity requirement: Minimum 8 characters, with at least 1 uppercase, 1 lowercase, 1 number, and 1 special symbol (e.g. ZimoAdmin@2026!).'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/auth/setup-initial-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName.trim(),
          email: regEmail.trim(),
          password: regPassword,
          role: regRole,
          setupToken: setupToken.trim() || 'zimo-initial-setup-token-2026-secure',
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Failed to register administrator account.');
      } else {
        setSuccessMessage('Administrator provisioned successfully! Logging you in...');
        if (data.token) {
          localStorage.setItem('zimo_auth_token', data.token);
          // Auto sign in with newly created credentials
          await login(regEmail.trim(), regPassword);
          navigate(effectiveReturnUrl, { replace: true });
        } else {
          setAuthMode('signin');
          setEmail(regEmail.trim());
          setPassword(regPassword);
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Network error during administrator registration.';
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickFill = () => {
    setEmail('admin@zimogroups.com');
    setPassword('ZimoAdmin@2026!');
  };

  return (
    <div className="min-h-[85vh] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-surface-light">
      <SEO
        title={
          portal === 'estate'
            ? 'ZIMO Estate Administration Portal | ZIMO Groups'
            : 'ZIMO Networks Administration Portal | ZIMO Groups'
        }
        noIndex={true}
      />
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center mb-6">
          <Logo size="md" />
        </div>

        {/* Portal Switcher Tabs */}
        <div className="flex rounded-xl bg-slate-200/90 p-1 border border-slate-300 shadow-inner mb-5">
          <button
            type="button"
            onClick={() => {
              setPortal('estate');
              setError(null);
              setSuccessMessage(null);
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-bold transition-all ${
              portal === 'estate'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>ZIMO Estate Portal</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPortal('networks');
              setError(null);
              setSuccessMessage(null);
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-bold transition-all ${
              portal === 'networks'
                ? 'bg-blue-700 text-white shadow-sm'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>ZIMO Networks Portal</span>
          </button>
        </div>

        <h1 className="text-center text-3xl font-heading font-bold text-gray-900 tracking-tight">
          {portal === 'estate' ? 'ZIMO Estate Administration' : 'ZIMO Networks Administration'}
        </h1>
        <p className="mt-2 text-center text-sm text-gray-600">
          {portal === 'estate'
            ? 'Land Plots, Survey Layouts & Real Estate Management Console'
            : 'Student Internships, Certification Courses & Applications Console'}
        </p>

        <div className="mt-2 flex justify-center">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
              portal === 'estate'
                ? 'text-emerald-800 bg-emerald-100 border border-emerald-300'
                : 'text-blue-800 bg-blue-100 border border-blue-300'
            }`}
          >
            {portal === 'estate' ? 'Estate Console Access' : 'Networks Console Access'}
          </span>
        </div>

        {/* Auth Mode Toggle Tabs */}
        <div className="mt-6 flex rounded-lg bg-gray-100 p-1 border border-gray-200">
          <button
            type="button"
            onClick={() => {
              setAuthMode('signin');
              setError(null);
            }}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-bold transition-all ${
              authMode === 'signin'
                ? 'bg-white text-brand-charcoal-dark shadow-sm'
                : 'text-gray-700 hover:text-gray-900'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode('register');
              setError(null);
            }}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-bold transition-all ${
              authMode === 'register'
                ? 'bg-white text-brand-violet shadow-sm'
                : 'text-gray-700 hover:text-gray-900'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Register Admin</span>
          </button>
        </div>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-sm border border-border-light rounded-2xl sm:px-10">
          {error && (
            <div
              role="alert"
              aria-live="assertive"
              className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
            >
              <div className="flex items-start">
                <svg className="w-5 h-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{error}</span>
              </div>
            </div>
          )}

          {successMessage && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {authMode === 'signin' ? (
            /* SIGN IN FORM */
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div>
                <label htmlFor="admin-email" className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                  Work Email Address
                </label>
                <div className="mt-1.5">
                  <input
                    id="admin-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="appearance-none block w-full px-3.5 py-2.5 border border-gray-300 rounded-xl shadow-xs placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-violet text-sm"
                    placeholder="admin@zimogroups.com"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                  Password
                </label>
                <div className="mt-1.5">
                  <input
                    id="admin-password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="appearance-none block w-full px-3.5 py-2.5 border border-gray-300 rounded-xl shadow-xs placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-violet text-sm font-mono"
                    placeholder="••••••••••••"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  className={`w-full justify-center py-2.5 ${
                    portal === 'estate'
                      ? 'bg-emerald-700 hover:bg-emerald-800 focus:ring-emerald-500'
                      : 'bg-blue-700 hover:bg-blue-800 focus:ring-blue-500'
                  }`}
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? 'Authenticating...'
                    : portal === 'estate'
                    ? 'Sign In to Estate Admin Portal'
                    : 'Sign In to Networks Admin Portal'}
                </Button>
              </div>

              <div className="bg-purple-50/60 p-3 rounded-xl border border-purple-100 flex items-center justify-between text-xs">
                <span className="text-slate-600 font-medium">Default Credentials:</span>
                <button
                  type="button"
                  onClick={handleQuickFill}
                  className="font-bold text-brand-violet hover:underline text-xs"
                >
                  Click to Auto-fill
                </button>
              </div>

              <div className="pt-2 text-center">
                {portal === 'estate' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setPortal('networks');
                      setError(null);
                    }}
                    className="text-xs text-blue-700 hover:underline font-semibold"
                  >
                    Managing Internships &amp; Resumes? Switch to Networks Portal &rarr;
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setPortal('estate');
                      setError(null);
                    }}
                    className="text-xs text-emerald-700 hover:underline font-semibold"
                  >
                    Managing Land Plots &amp; Properties? Switch to Estate Portal &rarr;
                  </button>
                )}
              </div>
            </form>
          ) : (
            /* REGISTER NEW ADMIN FORM */
            <form onSubmit={handleRegister} className="space-y-4" noValidate>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                  Full Name
                </label>
                <div className="mt-1.5">
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="appearance-none block w-full px-3.5 py-2.5 border border-gray-300 rounded-xl shadow-xs placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-violet text-sm"
                    placeholder="e.g. Vishwa K"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                  Corporate Email
                </label>
                <div className="mt-1.5">
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="appearance-none block w-full px-3.5 py-2.5 border border-gray-300 rounded-xl shadow-xs placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-violet text-sm"
                    placeholder="vishwa@zimogroups.com"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                  Create Password
                </label>
                <div className="mt-1.5">
                  <input
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="appearance-none block w-full px-3.5 py-2.5 border border-gray-300 rounded-xl shadow-xs placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-violet text-sm font-mono"
                    placeholder="Min 8 chars, 1 Upper, 1 Special"
                    disabled={isSubmitting}
                  />
                </div>
                <p className="text-[10px] text-gray-600 mt-1">
                  Requires 8+ chars, uppercase, lowercase, number, and symbol (e.g. Zimo@2026!).
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                  Administrative Role
                </label>
                <div className="mt-1.5">
                  <select
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value as any)}
                    className="block w-full px-3.5 py-2.5 border border-gray-300 rounded-xl shadow-xs focus:outline-none focus:ring-2 focus:ring-brand-violet text-sm bg-white"
                  >
                    <option value="estate_admin">ZIMO Estate Administrator (Land Plots, Layouts &amp; Properties)</option>
                    <option value="hr_admin">ZIMO Networks Administrator (Student Internships, Courses &amp; Resumes)</option>
                    <option value="superadmin">Super Administrator (Holding Company - Full Estate &amp; Networks Access)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center justify-between">
                  <span>Administrative Setup Key</span>
                  <KeyRound className="w-3 h-3 text-gray-400" />
                </label>
                <div className="mt-1.5">
                  <input
                    type="text"
                    required
                    value={setupToken}
                    onChange={(e) => setSetupToken(e.target.value)}
                    className="appearance-none block w-full px-3.5 py-2 border border-gray-300 rounded-xl shadow-xs text-xs font-mono bg-gray-50 text-gray-600 focus:outline-none focus:ring-2 focus:ring-brand-violet"
                    placeholder="zimo-initial-setup-token-2026-secure"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  className={`w-full justify-center py-2.5 ${
                    portal === 'estate'
                      ? 'bg-emerald-700 hover:bg-emerald-800 focus:ring-emerald-500'
                      : 'bg-blue-700 hover:bg-blue-800 focus:ring-blue-500'
                  }`}
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? 'Registering...'
                    : portal === 'estate'
                    ? 'Register as Estate Administrator'
                    : 'Register as Networks Administrator'}
                </Button>
              </div>
            </form>
          )}

          <div className="mt-6 border-t border-gray-100 pt-4">
            <p className="text-xs text-gray-500 text-center leading-relaxed">
              Protected by bcrypt salt encryption, sliding-window rate limiting, and security audit logging.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
