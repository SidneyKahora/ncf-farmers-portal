import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock, FileCheck2, Scale, Sprout, Wallet } from 'lucide-react';
import api, { formatKES, formatNumber, getErrorMessage } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { ErrorState, Spinner, StatusBadge } from '../components/ui.jsx';

const FIELD =
  'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1600&q=80';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Dashboard() {
  const { farmer } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [active, apps, posted] = await Promise.all([
        api.get('/farmer/active'),
        api.get('/farmer/applications'),
        api.get('/contracts/posted'),
      ]);
      setData({
        contracts: active.data.contracts,
        summary: active.data.summary,
        applications: apps.data,
        posted: posted.data,
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Spinner label="Preparing your dashboard…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const { contracts, summary, applications, posted } = data;
  const pending = applications.filter((a) => a.Status === 'Pending').length;
  const available = posted.filter((p) => !p.HasApplied);
  const firstName = farmer?.fullName?.split(' ')[0] || 'Farmer';

  return (
    <div className="animate-fade-up space-y-6">
      <div>
        <p className="text-sm font-medium text-gold-600">
          {new Date().toLocaleDateString('en-KE', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
        <h1 className="mt-1 font-display text-4xl font-semibold text-forest-950 sm:text-5xl">
          {greeting()}, {firstName}.
        </h1>
      </div>

      {/* Bento grid */}
      <div className="grid auto-rows-[minmax(150px,auto)] grid-cols-1 gap-5 md:grid-cols-4 lg:grid-cols-6">
        {/* Hero card */}
        <Link
          to="/portal/contracts"
          className="group relative col-span-1 overflow-hidden rounded-3xl shadow-soft md:col-span-4 md:row-span-2 lg:col-span-4"
        >
          <img src={FIELD} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/50 to-transparent" />
          <div className="relative flex h-full min-h-[320px] flex-col justify-end p-7 text-white">
            <span className="glass-dark mb-4 inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold">
              <Sprout className="h-3.5 w-3.5 text-gold-300" /> {available.length} new tender{available.length === 1 ? '' : 's'} open
            </span>
            <h2 className="font-display text-3xl font-semibold leading-tight">Your next season starts here.</h2>
            <p className="mt-2 max-w-md text-sm text-white/80">Lock in a guaranteed price per kilo before you plant a single seed.</p>
            <span className="mt-5 inline-flex w-fit items-center gap-2 rounded-2xl bg-gold-400 px-4 py-2.5 text-sm font-semibold text-forest-950 transition group-hover:gap-3">
              Browse tenders <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
        </Link>

        {/* Active contracts */}
        <div className="relative col-span-1 overflow-hidden rounded-3xl bg-gradient-to-br from-forest-600 to-forest-900 p-6 text-white shadow-soft transition duration-300 hover:-translate-y-1 md:col-span-2 lg:col-span-2">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
          <FileCheck2 className="h-6 w-6 text-gold-300" />
          <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-forest-200">Active contracts</p>
          <p className="mt-1 font-display text-5xl font-semibold">{summary.activeCount}</p>
        </div>

        {/* Pending applications */}
        <div className="relative col-span-1 overflow-hidden rounded-3xl bg-gradient-to-br from-gold-300 to-gold-500 p-6 text-forest-950 shadow-soft transition duration-300 hover:-translate-y-1 md:col-span-2 lg:col-span-2">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/30 blur-2xl" />
          <Clock className="h-6 w-6 text-forest-900" />
          <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-forest-900/70">Pending applications</p>
          <p className="mt-1 font-display text-5xl font-semibold">{pending}</p>
        </div>

        {/* Contract value */}
        <div className="glass col-span-1 rounded-3xl p-6 transition duration-300 hover:-translate-y-1 md:col-span-2 lg:col-span-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-100 text-forest-700">
            <Wallet className="h-5 w-5" />
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-forest-800/70">Active contract value</p>
          <p className="mt-1 font-display text-3xl font-semibold text-forest-950">{formatKES(summary.totalActiveValue)}</p>
        </div>

        {/* Contracted volume */}
        <div className="glass col-span-1 rounded-3xl p-6 transition duration-300 hover:-translate-y-1 md:col-span-2 lg:col-span-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-100 text-gold-700">
            <Scale className="h-5 w-5" />
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-forest-800/70">Contracted volume</p>
          <p className="mt-1 font-display text-3xl font-semibold text-forest-950">
            {formatNumber(summary.totalContractedKg)} <span className="text-lg text-forest-900/50">kg</span>
          </p>
        </div>

        {/* Recent contracts */}
        <div className="glass col-span-1 rounded-3xl p-6 md:col-span-4 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-xl font-semibold text-forest-950">Recent contracts</h3>
            <Link to="/portal/my-contracts"className="inline-flex items-center gap-1 text-sm font-semibold text-forest-700 transition hover:text-gold-600">
              View all <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          {contracts.length === 0 ? (
            <p className="py-6 text-center text-sm text-forest-900/50">No contracts yet. Apply for a tender to get started.</p>
          ) : (
            <ul className="divide-y divide-forest-900/5">
              {contracts.slice(0, 3).map((c) => (
                <li key={c.ContractID} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                  <div>
                    <p className="font-semibold text-forest-950">{c.CropName}</p>
                    <p className="text-xs text-forest-900/50">
                      {formatNumber(c.ContractedQtyKg)} kg @ {formatKES(c.PricePerKg)}/kg
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-display text-lg font-semibold text-forest-900">{formatKES(c.ContractValue)}</span>
                    <StatusBadge status={c.Status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
