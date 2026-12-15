import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api, ApiError } from '../../services/api';

function AdminLoginPage() {
  const { isAuthenticated, login, setup } = useAuth();
  const navigate = useNavigate();
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [setupSecretRequired, setSetupSecretRequired] = useState(false);
  const [email, setEmail] = useState('onkarbirangal564@gmail.com');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [setupSecret, setSetupSecret] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin/dashboard', { replace: true });
      return;
    }
    api
      .getAuthStatus()
      .then((res) => {
        setSetupRequired(Boolean(res.setupRequired));
        setSetupSecretRequired(Boolean(res.setupSecretRequired));
        if (res.adminEmail) setEmail(res.adminEmail);
      })
      .catch(() => {
        setError('Unable to reach authentication service. Verify the backend API is running on port 5000.');
      })
      .finally(() => setCheckingStatus(false));
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    if (setupRequired) {
      if (password.length < 8) {
        setError('Choose a password with at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (setupSecretRequired && !setupSecret.trim()) {
        setError('Please enter the ADMIN_SETUP_SECRET configured in server/.env.');
        return;
      }
    }
    setSubmitting(true);
    try {
      if (setupRequired) {
        await setup(email.trim(), password, setupSecretRequired ? setupSecret.trim() : undefined);
      } else {
        await login(email.trim(), password);
      }
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Authentication failed. Please verify your credentials.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#080B14] text-slate-900 dark:text-[#F8FAFC] flex flex-col justify-center px-4 py-12">
      <div className="max-w-md w-full mx-auto space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-[#A1A9BB] hover:text-slate-950 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Portfolio</span>
        </Link>

        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-7 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#8B5CF6]/15 text-[#8B5CF6]">
              {setupRequired ? <ShieldCheck className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
              {checkingStatus
                ? 'Checking Access...'
                : setupRequired
                  ? 'First-Run Admin Setup'
                  : 'Admin Sign In'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-[#A1A9BB] leading-relaxed">
              {setupRequired
                ? 'Claim your portfolio administrator account by choosing a strong password. This one-time setup locks automatically once completed.'
                : 'Sign in with your administrator credentials to manage portfolio content, projects, resume, and messages.'}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          {!checkingStatus && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-email"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  Administrator Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322] text-slate-950 dark:text-white focus:outline-none focus:border-[#8B5CF6]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  {setupRequired ? 'Create Admin Password (min 8 chars)' : 'Password'}
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete={setupRequired ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322] text-slate-950 dark:text-white focus:outline-none focus:border-[#8B5CF6]"
                />
              </div>

              {setupRequired && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-confirm-password"
                    className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="admin-confirm-password"
                    type="password"
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322] text-slate-950 dark:text-white focus:outline-none focus:border-[#8B5CF6]"
                  />
                </div>
              )}

              {setupRequired && setupSecretRequired && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-setup-secret"
                    className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                  >
                    Admin Setup Secret
                  </label>
                  <input
                    id="admin-setup-secret"
                    type="password"
                    required
                    value={setupSecret}
                    onChange={(e) => setSetupSecret(e.target.value)}
                    placeholder="Configured in server/.env"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322] text-slate-950 dark:text-white focus:outline-none focus:border-[#8B5CF6]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-lg bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#7C3AED] disabled:opacity-60 transition-colors"
              >
                {submitting
                  ? setupRequired
                    ? 'Creating Admin Account...'
                    : 'Signing In...'
                  : setupRequired
                    ? 'Claim Admin Account'
                    : 'Sign In to Dashboard'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export { AdminLoginPage };
