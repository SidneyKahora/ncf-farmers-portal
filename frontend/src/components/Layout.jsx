import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Sprout, WalletCards, LogOut, Leaf } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const NAV = [
  { to: '/portal', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/portal/contracts', label: 'Open Tenders', icon: Sprout },
  { to: '/portal/my-contracts', label: 'My Contracts', icon: WalletCards },
];

function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

export default function Layout() {
  const { farmer, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-stone-100 to-forest-50/60">
      {/* Decorative glows */}
      <div className="pointer-events-none fixed -right-32 -top-32 h-96 w-96 rounded-full bg-gold-300/20 blur-3xl" />
      <div className="pointer-events-none fixed -bottom-40 left-1/3 h-96 w-96 rounded-full bg-forest-400/10 blur-3xl" />

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-4 left-4 z-30 hidden w-64 flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-b from-forest-900 to-forest-950 p-5 text-white shadow-soft lg:flex">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold-400/20 blur-3xl" />
        <div className="relative">
          <div className="mb-10 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-300 to-gold-500 text-forest-950 shadow-glow">
              <Leaf className="h-6 w-6" />
            </div>
            <div>
              <p className="font-display text-lg font-semibold leading-tight">Njoro Canning</p>
              <p className="text-[11px] uppercase tracking-[0.2em] text-gold-300">Farmer Portal</p>
            </div>
          </div>

          <nav className="space-y-1.5">
            {NAV.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition duration-300 ${
                    isActive
                      ? 'bg-white/10 text-white shadow-inner ring-1 ring-white/15'
                      : 'text-forest-200 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className={`h-5 w-5 transition ${isActive ? 'text-gold-300' : 'group-hover:text-gold-300'}`} />
                    {label}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="relative glass-dark rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-400 text-sm font-bold text-forest-950">
              {initials(farmer?.fullName)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{farmer?.fullName}</p>
              <p className="truncate text-xs text-forest-200">{farmer?.county || 'Farmer'}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 border-b border-white/40 bg-stone-50/70 backdrop-blur-xl lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-gold-300 to-gold-500 text-forest-950">
              <Leaf className="h-5 w-5" />
            </div>
            <span className="font-display text-base font-semibold text-forest-900">Njoro Farmer Portal</span>
          </div>
          <button onClick={handleLogout} className="rounded-xl p-2 text-forest-800 hover:bg-forest-100" aria-label="Sign out">
            <LogOut className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  isActive ? 'bg-forest-900 text-white' : 'bg-white/70 text-forest-800'
                }`
              }
            >
              <Icon className="h-4 w-4" /> {label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="relative px-4 py-6 sm:px-6 lg:ml-72 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
