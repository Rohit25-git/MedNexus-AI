import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, ArrowRight, RefreshCw, KeyRound, Mail, Lock } from 'lucide-react';
import { getUserByEmail } from '../services/db';

export const Login: React.FC = () => {
  const { login, verifyOtp } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'credentials' | 'otp'>('credentials');
  
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email || !password) {
      setError('Please fill in all credentials fields.');
      setLoading(false);
      return;
    }

    try {
      const res = await login(email);
      if (res.success && res.requiresOtp) {
        setStep('otp');
        setInfoMsg(`A verification OTP has been sent to ${email}. (Use code "123456")`);
      } else if (res.success) {
        // Direct bypass
        const profile = getUserByEmail(email);
        if (profile) {
          navigate(`/dashboard/${profile.role}`);
        }
      } else {
        setError(res.error || 'Authentication failed.');
      }
    } catch (err: any) {
      setError('System connection failure. Check server logs.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (otp.length !== 6) {
      setError('OTP code must be a 6-digit number.');
      setLoading(false);
      return;
    }

    try {
      const res = await verifyOtp(email, otp);
      if (res.success && res.user) {
        navigate(`/dashboard/${res.user.role}`);
      } else {
        setError(res.error || 'Invalid OTP code.');
      }
    } catch (err: any) {
      setError('An error occurred during verification.');
    } finally {
      setLoading(false);
    }
  };

  const selectQuickCredentials = async (roleEmail: string) => {
    setEmail(roleEmail);
    setPassword('password123');
    setLoading(true);
    setError('');
    try {
      const res = await login(roleEmail);
      if (res.success) {
        const verifyRes = await verifyOtp(roleEmail, '123456');
        if (verifyRes.success && verifyRes.user) {
          navigate(`/dashboard/${verifyRes.user.role}`);
        } else {
          setError(verifyRes.error || 'Authentication verification code failed.');
        }
      } else {
        setError(res.error || 'Credentials mismatch.');
      }
    } catch (err) {
      setError('Connection bypass failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white font-sans">
          {step === 'credentials' ? 'Welcome Back' : 'Double-Factor Audit'}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
          {step === 'credentials' 
            ? 'Sign in to access your secure patient ledger.' 
            : 'For HIPAA compliance, verify the OTP sent to your mailbox.'
          }
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200/50 dark:border-red-950/50 flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-700 dark:text-red-300 font-medium">{error}</p>
        </div>
      )}

      {/* Info Alert */}
      {infoMsg && (
        <div className="mb-6 p-4 rounded-xl bg-primary-50 dark:bg-primary-950/20 border border-primary-100/50 dark:border-primary-950/50 flex items-start gap-3">
          <KeyRound className="h-5 w-5 text-primary-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-primary-700 dark:text-primary-300 font-medium">{infoMsg}</p>
        </div>
      )}

      {/* Login Flow */}
      {step === 'credentials' ? (
        <form onSubmit={handleCredentialsSubmit} className="space-y-5">
          {/* Email input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-450 dark:text-slate-500" />
              <input
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none text-sm transition-all"
              />
            </div>
          </div>

          {/* Password input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Password</label>
              <a href="#" className="text-xs text-primary-500 hover:underline">Forgot password?</a>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-450 dark:text-slate-500" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none text-sm transition-all"
              />
            </div>
          </div>

          {/* Remember me */}
          <div className="flex items-center">
            <input
              type="checkbox"
              id="remember"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4.5 w-4.5 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
            />
            <label htmlFor="remember" className="ml-2 text-sm text-slate-500 dark:text-slate-400 select-none">Remember this browser</label>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl font-medium text-white bg-primary-600 hover:bg-primary-500 shadow-lg shadow-primary-500/10 flex items-center justify-center gap-2 hover:shadow-primary-500/25 transition-all disabled:opacity-50"
          >
            {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'Request OTP Verification'}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </button>

          {/* Quick Sandbox Login Buttons */}
          <div className="mt-8 pt-6 border-t border-slate-200/50 dark:border-slate-800/80">
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-3">Quick Testing Accounts</span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button 
                type="button" 
                onClick={() => selectQuickCredentials('patient@mednexus.ai')}
                className="py-2.5 px-3 rounded-lg border border-slate-200 dark:border-slate-800 text-left hover:bg-slate-50 dark:hover:bg-slate-850/60 transition-colors"
              >
                <span className="font-semibold text-slate-700 dark:text-slate-350 block">Patient Profile</span>
                <span className="text-slate-450 dark:text-slate-400 text-[10px]">patient@mednexus.ai</span>
              </button>
              <button 
                type="button" 
                onClick={() => selectQuickCredentials('doctor@mednexus.ai')}
                className="py-2.5 px-3 rounded-lg border border-slate-200 dark:border-slate-800 text-left hover:bg-slate-50 dark:hover:bg-slate-850/60 transition-colors"
              >
                <span className="font-semibold text-slate-700 dark:text-slate-350 block">Doctor Panel</span>
                <span className="text-slate-450 dark:text-slate-400 text-[10px]">doctor@mednexus.ai</span>
              </button>
              <button 
                type="button" 
                onClick={() => selectQuickCredentials('hospital@mednexus.ai')}
                className="py-2.5 px-3 rounded-lg border border-slate-200 dark:border-slate-800 text-left hover:bg-slate-50 dark:hover:bg-slate-850/60 transition-colors"
              >
                <span className="font-semibold text-slate-700 dark:text-slate-350 block">Hospital Admin</span>
                <span className="text-slate-450 dark:text-slate-400 text-[10px]">hospital@mednexus.ai</span>
              </button>
              <button 
                type="button" 
                onClick={() => selectQuickCredentials('admin@mednexus.ai')}
                className="py-2.5 px-3 rounded-lg border border-slate-200 dark:border-slate-800 text-left hover:bg-slate-50 dark:hover:bg-slate-850/60 transition-colors"
              >
                <span className="font-semibold text-slate-700 dark:text-slate-350 block">Super Admin</span>
                <span className="text-slate-450 dark:text-slate-400 text-[10px]">admin@mednexus.ai</span>
              </button>
            </div>
          </div>
        </form>
      ) : (
        <form onSubmit={handleOtpSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block text-center">Enter 6-Digit OTP</label>
            <input
              type="text"
              maxLength={6}
              placeholder="000000"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              className="w-full text-center text-2xl font-bold tracking-[0.75em] py-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-darkCard focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl font-medium text-white bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-500 hover:to-accent-500 shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'Confirm Verification Code'}
          </button>

          <div className="flex items-center justify-between text-xs pt-2">
            <button 
              type="button" 
              onClick={() => setStep('credentials')} 
              className="text-slate-500 hover:text-slate-800 dark:hover:text-white"
            >
              Modify Email
            </button>
            <button 
              type="button" 
              onClick={() => setOtp('123456')} 
              className="text-primary-500 hover:underline"
            >
              Auto-fill "123456"
            </button>
          </div>
        </form>
      )}

      {/* Bottom redirection */}
      <div className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
        Don't have an account?{' '}
        <Link to="/register" className="font-semibold text-primary-500 hover:underline">
          Register here
        </Link>
      </div>
    </div>
  );
};
