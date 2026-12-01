import { useCallback, useEffect, useMemo, useState } from 'react';
import { FileText, Scale, TrendingUp } from 'lucide-react';
import api, { formatKES, formatNumber, getErrorMessage } from '../api.js';
import { EmptyState, ErrorState, Spinner, StatusBadge } from '../components/ui.jsx';

const TABS = ['All', 'Active', 'Completed', 'Terminated'];

export default function MyContracts() {
  const [data, setData] = useState({ contracts: [], summary: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('All');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/farmer/active');
      setData(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(
    () => (tab === 'All' ? data.contracts : data.contracts.filter((c) => c.Status === tab)),
    [data.contracts, tab]
  );

  if (loading) return <Spinner label="Loading your contracts…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const { summary } = data;

  return (
    <div className="animate-fade-up space-y-6">
      <div>
        <h1 className="font-display text-4xl font-semibold text-forest-950">My contracts</h1>
        <p className="mt-1 text-forest-900/60">Your agreements and what they're worth.</p>
      </div>

      {/* Ledger summary card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-forest-800 via-forest-900 to-forest-950 p-7 text-white shadow-soft">
        <div className="absolute -right-10 -top-10 h-56 w-56 rounded-full bg-gold-400/25 blur-3xl" />
        <div className="absolute -bottom-16 left-10 h-48 w-48 rounded-full bg-forest-400/20 blur-3xl" />
        <div className="relative grid gap-6 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-gold-300">
              <TrendingUp className="h-4 w-4" /> Active contract value
            </p>
            <p className="mt-2 font-display text-5xl font-semibold sm:text-6xl">{formatKES(summary?.totalActiveValue)}</p>
          </div>
          <div className="glass-dark rounded-2xl p-4">
            <Scale className="h-5 w-5 text-gold-300" />
            <p className="mt-3 text-xs text-white/60">Contracted volume</p>
            <p className="font-display text-2xl font-semibold">{formatNumber(summary?.totalContractedKg)} kg</p>
            <p className="mt-1 text-xs text-white/60">{summary?.activeCount || 0} active</p>
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`shrink-0 rounded-full px-5 py-2 text-sm font-semibold transition duration-300 ${
              tab === t ? 'bg-forest-900 text-white shadow-soft' : 'bg-white/70 text-forest-800 hover:bg-white'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Nothing here yet"
          text={tab === 'All' ? 'Approved applications will appear here as active contracts.' : `You have no ${tab.toLowerCase()} contracts.`}
        />
      ) : (
        <ul className="space-y-4">
          {visible.map((c) => (
            <li
              key={c.ContractID}
              className="glass group flex flex-col gap-5 rounded-3xl p-5 transition duration-300 hover:-translate-y-1 hover:bg-white/80 hover:shadow-2xl sm:flex-row sm:items-center sm:justify-between sm:p-6"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-forest-600 to-forest-800 font-display text-xl font-semibold text-gold-300 shadow-soft">
                  {c.CropName.charAt(0)}
                </div>
                <div>
                  <h3 className="font-display text-xl font-semibold text-forest-950">{c.CropName}</h3>
                  <p className="text-xs text-forest-900/50">
                    Contract #{c.ContractID} · Since{' '}
                    {new Date(c.CreatedAt).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6 sm:flex sm:items-center sm:gap-10">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-forest-900/50">Quantity</p>
                  <p className="font-semibold text-forest-950">{formatNumber(c.ContractedQtyKg)} kg</p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-forest-900/50">Price</p>
                  <p className="font-semibold text-forest-950">{formatKES(c.PricePerKg)}/kg</p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-forest-900/50">Value</p>
                  <p className="font-display text-xl font-semibold text-forest-800">{formatKES(c.ContractValue)}</p>
                </div>
                <div className="flex items-center">
                  <StatusBadge status={c.Status} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
