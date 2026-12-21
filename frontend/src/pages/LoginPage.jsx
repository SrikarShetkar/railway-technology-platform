import { useState } from 'react';
import { useNavigate, useOutletContext, Link } from 'react-router-dom';
import { KeyRound, Lock, Mail, ShieldCheck, User, UserPlus } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

export default function LoginPage() {
  const { login, register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const { readOnlyDemo } = useOutletContext() || {};

  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const loggedUser =
        mode === 'login'
          ? await login(form.email, form.password)
          : await register(form.name, form.email, form.password);

      addToast(`Welcome back, ${loggedUser.name}!`, 'success');
      navigate(loggedUser.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      addToast(err.message || 'Authentication failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (readOnlyDemo) return <div className="panel max-w-md mx-auto p-6 space-y-3"><h1 className="text-xl font-semibold">Account access unavailable</h1><p className="text-sm text-slate-700">This hosted demonstration does not store accounts. Database configuration is required to enable sign-in.</p><Link className="text-blue-800 underline" to="/">Return to overview</Link></div>;
  return (
    <div className="max-w-md mx-auto py-8">
      <div className="panel rounded-lg p-7 space-y-6 border border-blue-200">
        <div className="text-center space-y-2">
          <div className="h-12 w-12 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-800 mx-auto">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            {mode === 'login' ? 'Sign in to RailScope' : 'Create Platform Account'}
          </h1>
          <p className="text-xs text-slate-600">
            Access your research workspace.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1 rounded-md bg-slate-100 border border-slate-200">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`rounded-lg py-2 text-xs font-semibold transition ${
              mode === 'login' ? 'bg-blue-800 text-white' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`rounded-lg py-2 text-xs font-semibold transition ${
              mode === 'register' ? 'bg-blue-800 text-white' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
              <div className="relative">
                <User className="h-4 w-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your name"
                  className="w-full rounded-md bg-slate-100 border border-slate-200 pl-9 pr-3 py-2.5 text-sm text-slate-900 focus:border-blue-200 focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="h-4 w-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="email@example.com"
                className="w-full rounded-md bg-slate-100 border border-slate-200 pl-9 pr-3 py-2.5 text-sm text-slate-900 focus:border-blue-200 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="h-4 w-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Minimum 8 characters"
                className="w-full rounded-md bg-slate-100 border border-slate-200 pl-9 pr-3 py-2.5 text-sm text-slate-900 focus:border-blue-200 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-blue-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 disabled:opacity-60 transition"
          >
            {mode === 'login' ? <KeyRound className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
            {submitting
              ? 'Authenticating...'
              : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
          </button>
        </form>

        <div className="rail-disclosure">Access to administration features is role-restricted. Contact the workspace administrator for an account. Do not use demonstration credentials in production.</div>
      </div>
    </div>
  );
}

