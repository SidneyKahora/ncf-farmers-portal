import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Leaf, Loader2, Lock, Phone, ShieldCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../api.js';

const HERO =
  'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1800&q=80';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!phone.trim() || !password) {
      setError('Enter your phone number and password.');
      return;
    }
    setLoading(true);
    try {
      const user = await login(phone.trim(), password);
      if (user?.role === 'Admin' || user?.role === 'SuperAdmin') {
        navigate('/admin', { replace: true });
      } else {
        setError('Unauthorized access. Factory admin accounts only.');
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to sign in right now.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Hero side */}
      <section className="relative hidden overflow-hidden lg:block">
        <img src={HERO} alt="Sunrise over a farm field" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/70 to-forest-900/30" />
        <div className="absolute inset-0 bg-gradient-to-br from-forest-950/60 via-transparent to-gold-500/20" />

        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-300 to-gold-500 text-forest-950 shadow-glow">
              <Leaf className="h-6 w-6" />
            </div>
            <div>
              <p className="font-display text-xl font-semibold">Njoro Canning Factory</p>
              <p className="text-[11px] uppercase tracking-[0.25em] text-gold-300">Admin Portal</p>
            </div>
          </div>

          <div className="max-w-lg animate-fade-up">
            <h1 className="font-display text-5xl font-semibold leading-[1.1]">
              Grow with <span className="text-gold-300">certainty.</span>
            </h1>
            <p className="mt-5 text-lg text-white/80">
              Publish open crop tenders and manage public availability for Njoro Canning farmer partnerships.
            </p>
            <div className="glass-dark mt-8 inline-flex items-center gap-3 rounded-2xl px-4 py-3 text-sm">
              <ShieldCheck className="h-5 w-5 text-gold-300" />
              Authorized Factory Personnel Only
            </div>
          </div>
        </div>
      </section>

      {/* Form side */}
      <section className="relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-stone-50 via-stone-100 to-forest-50 px-6 py-12">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-gold-300/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-forest-300/30 blur-3xl" />

        <div className="glass relative w-full max-w-md animate-fade-up rounded-3xl p-8 sm:p-10">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-300 to-gold-500 text-forest-950">
              <Leaf className="h-6 w-6" />
            </div>
            <p className="font-display text-lg font-semibold text-forest-900">Njoro Admin Portal</p>
          </div>

          <h2 className="font-display text-3xl font-semibold text-forest-950">Admin sign in</h2>
          <p className="mt-2 text-sm text-forest-900/60">Sign in with your authorized staff phone number.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-forest-800">Phone number</span>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-700/60" />
                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="username"
                  placeholder="0712 345 678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="input pl-11"
                />
              </div>
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-forest-800">Password</span>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-700/60" />
                <input
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input pl-11 pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-forest-700/60 transition hover:text-forest-900"
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            {error && (
              <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-gold w-full py-3.5">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Signing in…
                </>
              ) : (
                <>
                  Sign in <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-forest-900/50">
            Need admin access? Contact the Super Admin at Njoro Canning Factory.
          </p>
        </div>
      </section>
    </div>
  );
}