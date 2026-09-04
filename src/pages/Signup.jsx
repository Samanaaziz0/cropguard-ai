import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import FormInput from '../components/FormInput';
import { useAuth } from '../auth/AuthContext';

// Auto-format CNIC digits as XXXXX-XXXXXXX-X while typing
function formatCnic(value) {
  const digits = value.replace(/\D/g, '').slice(0, 13);
  const parts = [];
  if (digits.length > 0) parts.push(digits.slice(0, 5));
  if (digits.length > 5) parts.push(digits.slice(5, 12));
  if (digits.length > 12) parts.push(digits.slice(12));
  return parts.join('-');
}

// Accepts 0300XXXXXXX / 923XXXXXXXXX / +923XXXXXXXXX / 3XXXXXXXXX
function isValidPkPhone(value) {
  const digits = value.replace(/[\s\-()]/g, '');
  return /^(?:\+?92|0)?3[0-9]{9}$/.test(digits);
}

export default function Signup() {
  const { signup, online } = useAuth();
  const navigate = useNavigate();

  const [farmerName, setFarmerName] = useState('');
  const [cnic, setCnic] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Field-level validation (errors shown once a field has content)
  const fieldErrors = {};
  if (farmerName && farmerName.trim().length < 3) fieldErrors.farmerName = 'Enter your full name';
  if (cnic && cnic.replace(/\D/g, '').length !== 13) fieldErrors.cnic = 'CNIC must be 13 digits (e.g. 35202-1234567-1)';
  if (phoneNumber && !isValidPkPhone(phoneNumber)) fieldErrors.phoneNumber = 'Enter a valid mobile number (e.g. 0300 1234567)';
  if (password && password.length < 6) fieldErrors.password = 'At least 6 characters';

  const isValid =
    farmerName.trim().length >= 3 &&
    cnic.replace(/\D/g, '').length === 13 &&
    isValidPkPhone(phoneNumber) &&
    password.length >= 6;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy || !isValid) return;
    setError('');
    setBusy(true);
    try {
      await signup({ farmerName, cnic, phoneNumber, password });
      navigate('/register', { replace: true }); // account created → add your first field
    } catch (err) {
      setError(err.message || 'Signup failed — please try again');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="One account per farmer — register once, then add as many fields as you farm."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-leaf-700 hover:text-leaf-600">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormInput
          label="Full Name"
          type="text"
          placeholder="e.g. Muhammad Ali"
          value={farmerName}
          onChange={(e) => setFarmerName(e.target.value)}
          autoComplete="name"
          error={fieldErrors.farmerName}
          icon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          }
        />
        <FormInput
          label="CNIC (National ID)"
          type="text"
          inputMode="numeric"
          placeholder="35202-1234567-1"
          value={cnic}
          onChange={(e) => setCnic(formatCnic(e.target.value))}
          autoComplete="off"
          error={fieldErrors.cnic}
          hint="Your CNIC is your login and relief audit identity — kept private to your account"
          icon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 13a2 2 0 100-4 2 2 0 000 4zm0 0c-1.306 0-2.417.835-2.83 2" />
            </svg>
          }
        />
        <FormInput
          label="Mobile Number"
          type="tel"
          placeholder="0300 1234567"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          autoComplete="tel"
          error={fieldErrors.phoneNumber}
          hint="SMS alerts and relief confirmations are sent here"
          icon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
          }
        />
        <FormInput
          label="Password"
          type="password"
          placeholder="At least 6 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          error={fieldErrors.password}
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
          disabled={busy || !isValid}
          className="w-full py-3 rounded-lg bg-leaf-600 hover:bg-leaf-700 text-white text-sm font-semibold shadow-md shadow-leaf-600/20 transition-all active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {busy ? 'Creating account…' : 'Create Account'}
        </button>

        <p className="text-center text-[10px] text-soil-400 leading-relaxed">
          Your CNIC, phone, and password are stored with your account
          {online ? ' in the secure CropGuard database.' : ' in this browser (demo mode).'}{' '}
          No other farmer can ever see your fields or records.
        </p>
      </form>
    </AuthLayout>
  );
}
