import { useState } from 'react';
import { KeyRound, LogIn, Smartphone, UserPlus } from 'lucide-react';
import { useStore } from '../context/StoreContext';

type AuthMode = 'login_password' | 'login_otp' | 'register';

interface CustomerAuthPanelProps {
  compact?: boolean;
  onSuccess?: () => void;
}

export function CustomerAuthPanel({
  compact = false,
  onSuccess,
}: CustomerAuthPanelProps) {
  const {
    registerCustomer,
    loginCustomerWithPassword,
    loginCustomerWithOtp,
  } = useStore();

  const [mode, setMode] = useState<AuthMode>('login_password');
  const [error, setError] = useState<string | null>(null);

  // Password login
  const [identifier, setIdentifier] = useState('senthil@freshbrew.in');
  const [password, setPassword] = useState('password123');

  // Mobile OTP login
  const [otpPhone, setOtpPhone] = useState('9894011208');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  // Register
  const [regName, setRegName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regBusiness, setRegBusiness] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const handlePasswordLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = loginCustomerWithPassword(identifier, password);
    if (!res.ok) {
      setError(res.error || 'Sign in failed.');
      return;
    }
    onSuccess?.();
  };

  const handleSendOtp = () => {
    setError(null);
    if (otpPhone.replace(/\D/g, '').length < 10) {
      setError('Enter a valid 10-digit mobile number.');
      return;
    }
    setOtpSent(true);
    setOtpCode('1234');
  };

  const handleOtpLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = loginCustomerWithOtp(otpPhone, otpCode);
    if (!res.ok) {
      setError(res.error || 'OTP login failed.');
      return;
    }
    onSuccess?.();
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = registerCustomer({
      name: regName,
      username: regUsername,
      email: regEmail,
      phone: regPhone,
      password: regPassword,
      businessName: regBusiness,
      address: regAddress,
    });
    if (!res.ok) {
      setError(res.error || 'Registration failed.');
      return;
    }
    onSuccess?.();
  };

  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white ${
        compact ? 'p-4' : 'p-6'
      }`}
    >
      <div className="mb-4">
        <h3 className={compact ? 'text-sm font-semibold text-slate-900' : 'text-lg font-semibold text-slate-900'}>
          Customer Sign In &amp; Registration
        </h3>
        <p className="mt-0.5 text-xs text-slate-500">
          Access your orders, service OTPs, and Store-issued machine barcodes.
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="mb-4 grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => {
            setMode('login_password');
            setError(null);
          }}
          className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium transition-colors ${
            mode === 'login_password'
              ? 'bg-white text-slate-900 shadow-sm font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <LogIn className="h-3 w-3" />
          Password
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('login_otp');
            setError(null);
          }}
          className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium transition-colors ${
            mode === 'login_otp'
              ? 'bg-white text-slate-900 shadow-sm font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Smartphone className="h-3 w-3" />
          Mobile OTP
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setError(null);
          }}
          className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium transition-colors ${
            mode === 'register'
              ? 'bg-white text-slate-900 shadow-sm font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <UserPlus className="h-3 w-3" />
          Register
        </button>
      </div>

      {error && (
        <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {mode === 'login_password' && (
        <form onSubmit={handlePasswordLogin} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Email or Username
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="senthil@freshbrew.in"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-brand focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-brand focus:outline-none"
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>Demo: senthil@freshbrew.in / password123</span>
            <button
              type="button"
              onClick={() => {
                setIdentifier('senthil@freshbrew.in');
                setPassword('password123');
              }}
              className="font-semibold text-brand hover:underline"
            >
              Fill Demo
            </button>
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-brand py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-hover"
          >
            Sign In to Account
          </button>
        </form>
      )}

      {mode === 'login_otp' && (
        <form onSubmit={handleOtpLogin} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Mobile Number
            </label>
            <div className="mt-1 flex gap-2">
              <input
                type="tel"
                required
                value={otpPhone}
                onChange={(e) => setOtpPhone(e.target.value)}
                placeholder="10-digit mobile"
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono focus:border-brand focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSendOtp}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap shrink-0"
              >
                {otpSent ? 'Resend' : 'Send OTP'}
              </button>
            </div>
          </div>

          {otpSent && (
            <div>
              <label className="flex items-center justify-between text-xs font-medium text-slate-700">
                <span className="flex items-center gap-1">
                  <KeyRound className="h-3.5 w-3.5 text-brand" />
                  Enter 4-Digit Login OTP
                </span>
                <span className="font-mono text-[11px] text-emerald-700">
                  Demo OTP: 1234
                </span>
              </label>
              <input
                type="text"
                maxLength={4}
                required
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="1234"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm font-bold tracking-widest focus:border-brand focus:outline-none"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={!otpSent}
            className="w-full rounded-lg bg-brand py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-hover disabled:bg-slate-300"
          >
            Verify OTP &amp; Sign In
          </button>
        </form>
      )}

      {mode === 'register' && (
        <form onSubmit={handleRegister} className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-slate-700">
                Full Name
              </label>
              <input
                type="text"
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="Kavitha Rajan"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-brand focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-700">
                Username
              </label>
              <input
                type="text"
                required
                value={regUsername}
                onChange={(e) => setRegUsername(e.target.value)}
                placeholder="kavitha_pos"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-brand focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-slate-700">
                Email ID
              </label>
              <input
                type="email"
                required
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="kavitha@store.in"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-brand focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-700">
                Mobile Number
              </label>
              <input
                type="tel"
                required
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                placeholder="9840012345"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-mono focus:border-brand focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-slate-700">
                Business / Shop Name
              </label>
              <input
                type="text"
                value={regBusiness}
                onChange={(e) => setRegBusiness(e.target.value)}
                placeholder="Rajan Supermart"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-brand focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-700">
                Password
              </label>
              <input
                type="password"
                required
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="Create password"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-brand focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-700">
              Store Address
            </label>
            <input
              type="text"
              value={regAddress}
              onChange={(e) => setRegAddress(e.target.value)}
              placeholder="Street, Area, City"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-brand focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-brand py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-hover"
          >
            Register &amp; Sign In
          </button>
        </form>
      )}
    </div>
  );
}
