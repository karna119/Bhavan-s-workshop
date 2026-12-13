import { ArrowRight, Info, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import { SEED_USERS } from '../data/curriculum';
import type { UserProfile } from '../types/lms';

interface AuthScreenProps {
  onDemoSignIn: (email: string, password: string, displayName?: string) => string | null;
  onGoogleSignIn: () => void;
  authError: string;
}

export function AuthScreen({
  onDemoSignIn,
  onGoogleSignIn,
  authError,
}: AuthScreenProps) {
  const [mode, setMode] = useState<'signin' | 'create'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setFormError('Please enter your email address and password.');
      return;
    }
    if (mode === 'create' && fullName.trim().length < 2) {
      setFormError('Please enter your full name to create an account.');
      return;
    }
    const err = onDemoSignIn(
      email.trim(),
      password.trim(),
      mode === 'create' ? fullName.trim() : undefined,
    );
    if (err) {
      setFormError(err);
    } else {
      setFormError('');
    }
  };

  const handleQuickDemoSelect = (user: UserProfile) => {
    setMode('signin');
    setEmail(user.email);
    setPassword('password');
    setFormError('');
  };

  return (
    <div className="min-h-screen bg-[#080C18] text-slate-100 flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-[420px] space-y-7">
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <div className="mx-auto w-12 h-12 rounded-xl bg-gradient-to-br from-[#FB923C] to-[#EA580C] flex items-center justify-center shadow-lg shadow-orange-600/20 -rotate-3">
            <span className="font-display text-lg font-extrabold text-white tracking-tight">
              NB
            </span>
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-white tracking-tight">
              NeuralBro Academy
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Your journey into AI starts here.
            </p>
          </div>
        </div>

        {/* Auth Card */}
        <div className="bg-[#0F1523] border border-slate-800/90 rounded-2xl p-6 space-y-5 shadow-2xl">
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#090D18] border border-slate-800/80 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setFormError('');
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                mode === 'signin'
                  ? 'bg-[#253147] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('create');
                setFormError('');
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                mode === 'create'
                  ? 'bg-[#253147] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Create Account
            </button>
          </div>

          {(formError || authError) && (
            <div className="p-3 rounded-lg bg-red-950/60 border border-red-800/70 text-xs text-red-200">
              {formError || authError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'create' && (
              <div>
                <label htmlFor="auth-name" className="sr-only">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#0A0F1C] border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-orange-500"
                />
              </div>
            )}

            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <label htmlFor="auth-email" className="sr-only">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#0A0F1C] border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-orange-500"
              />
            </div>

            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <label htmlFor="auth-password" className="sr-only">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#0A0F1C] border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-orange-500"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-semibold rounded-xl transition-colors"
            >
              <span>{mode === 'signin' ? 'Sign In' : 'Create Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-slate-800" />
            <span className="shrink mx-3 text-[13px] font-semibold tracking-wider text-slate-500 uppercase">
              Or continue with
            </span>
            <div className="flex-grow border-t border-slate-800" />
          </div>

          <button
            type="button"
            onClick={onGoogleSignIn}
            className="w-full inline-flex items-center justify-center gap-2.5 py-2.5 px-4 bg-[#0D1322] hover:bg-[#161F34] border border-slate-800 text-slate-200 text-sm font-medium rounded-xl transition-colors"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M12 2a10 10 0 1 0 9.8 12h-9.8v-4h5.8A6 6 0 1 1 12 6c1.5 0 2.9.6 4 1.5l2.8-2.8A9.9 9.9 0 0 0 12 2Z"
              />
            </svg>
            <span>Google</span>
          </button>

          {/* Demo Credentials Box */}
          <div className="p-3.5 rounded-xl bg-[#0A0F1C] border border-slate-800/80 space-y-2">
            <p className="text-[13px] font-medium text-slate-400 flex items-center justify-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-slate-500" />
              <span>Demo Credentials (pwd: password)</span>
            </p>
            <div className="space-y-1.5">
              {SEED_USERS.map((demo) => (
                <button
                  key={demo.uid}
                  type="button"
                  onClick={() => handleQuickDemoSelect(demo)}
                  className="w-full py-1.5 px-2.5 rounded-md bg-[#111827] hover:bg-[#1E293B] border border-slate-800/80 text-center font-mono text-xs text-slate-300 transition-colors"
                >
                  {demo.email}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
