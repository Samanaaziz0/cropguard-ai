import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import FormInput from '../components/FormInput';
import { useAuth } from '../auth/AuthContext';

export default function Login() {
  const { login, online } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/dashboard';

  const [cnic, setCnic] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError('');
    setBusy(true);
    try {
      await login({ cnic, password });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed — please try again');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in with your CNIC to see your fields, health status, and alerts."
      footer={
        <>
          New to CropGuard?{' '}
          <Link to="/signup" className="font-semibold text-leaf-700 hover:text-leaf-600">
            Create a free account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormInput
          label="CNIC"
          type="text"
          inputMode="numeric"
          placeholder="35202-1234567-1"
          value={cnic}
          onChange={(e) => setCnic(e.target.value)}
          autoComplete="username"
          icon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 13a2 2 0 100-4 2 2 0 000 4zm0 0c-1.306 0-2.417.835-2.83 2" />
            </svg>
          }
        />
        <FormInput
          label="Password"
          type="password"
          placeholder="Your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          icon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          }
        />

        {error && (
          <div className="flex items-start gap-2 rounded-lg bg-danger-50 border border-danger-200 px-3.5 py-2.5 animate-fade-in-up">
            <svg className="w-4 h-4 text-danger-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-xs text-danger-700 leading-relaxed">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={busy || !cnic || !password}
          className="w-full py-3 rounded-lg bg-leaf-600 hover:bg-leaf-700 text-white text-sm font-semibold shadow-md shadow-leaf-600/20 transition-all active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {busy ? 'Logging in…' : 'Log In'}
        </button>

        {/* Demo credentials — one-click for judges */}
        <button
          type="button"
          onClick={() => {
            setCnic('35202-1234567-1');
            setPassword('demo1234');
          }}
          className="w-full py-2.5 rounded-lg border border-dashed border-soil-300 text-xs font-medium text-soil-500 hover:border-leaf-400 hover:text-leaf-700 transition-colors"
        >
          Use demo account — Muhammad Ali (CNIC 35202-1234567-1 / demo1234)
        </button>

        <p className="text-center text-[10px] text-soil-400">
          {online
            ? 'Accounts are stored securely in the CropGuard database.'
            : 'Demo mode: accounts are saved in this browser only.'}
        </p>
      </form>
    </AuthLayout>
  );
}
