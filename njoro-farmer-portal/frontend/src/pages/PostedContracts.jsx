import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Clock, Loader2, Sprout, X, Sparkles, Wheat } from 'lucide-react';
import api, { formatKES, getErrorMessage } from '../api.js';
import { EmptyState, ErrorState, Spinner } from '../components/ui.jsx';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80';

function ApplyModal({ contract, onClose, onSuccess }) {
  const [acres, setAcres] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !submitting && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, submitting]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const value = Number(acres);
    if (!Number.isFinite(value) || value <= 0) {
      setError('Enter the number of acres you plan to dedicate.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/contracts/apply', { postId: contract.PostID, proposedAcres: value });
      setDone(true);
      onSuccess(contract.PostID);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-forest-950/60 p-4 backdrop-blur-sm sm:items-center"
      onMouseDown={(e) => e.target === e.currentTarget && !submitting && onClose()}
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-md animate-scale-in overflow-hidden rounded-3xl bg-stone-50 shadow-2xl">
        <div className="relative h-36">
          <img src={contract.ImageURL || FALLBACK_IMG} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 to-forest-950/10" />
          <button
            onClick={onClose}
            disabled={submitting}
            className="glass-dark absolute right-4 top-4 rounded-xl p-2 text-white transition hover:bg-white/25"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="absolute bottom-4 left-6 text-white">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-gold-300">Apply for contract</p>
            <h3 className="font-display text-2xl font-semibold">{contract.CropName}</h3>
          </div>
        </div>

        {done ? (
          <div className="flex flex-col items-center gap-3 p-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h4 className="font-display text-2xl font-semibold text-forest-950">Application sent</h4>
            <p className="text-sm text-forest-900/60">The factory team will review your application. Track it from your dashboard.</p>
            <button onClick={onClose} className="btn-gold mt-3 w-full">Done</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-5 p-6" noValidate>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl bg-forest-100/70 p-3">
                <p className="text-xs text-forest-800/70">Price</p>
                <p className="font-display text-lg font-semibold text-forest-950">{formatKES(contract.PricePerKg)}/kg</p>
              </div>
              <div className="rounded-2xl bg-gold-100/70 p-3">
                <p className="text-xs text-gold-700">Duration</p>
                <p className="font-display text-lg font-semibold text-forest-950">{contract.ExpectedDurationDays} days</p>
              </div>
            </div>

            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-forest-800">Proposed acreage</span>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  step="0.25"
                  inputMode="decimal"
                  autoFocus
                  placeholder="e.g. 2.5"
                  value={acres}
                  onChange={(e) => setAcres(e.target.value)}
                  className="input pr-16"
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-forest-900/50">acres</span>
              </div>
            </label>

            {error && (
              <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <button type="button" onClick={onClose} disabled={submitting} className="flex-1 rounded-2xl border border-forest-900/10 bg-white px-5 py-3 text-sm font-semibold text-forest-800 transition hover:bg-forest-50">
                Cancel
              </button>
              <button type="submit" disabled={submitting} className="btn-gold flex-1">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Submitting…
                  </>
                ) : (
                  'Submit application'
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default function PostedContracts() {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/contracts/posted');
      setContracts(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const markApplied = (postId) =>
    setContracts((list) => list.map((c) => (c.PostID === postId ? { ...c, HasApplied: true } : c)));

  return (
    <div className="animate-fade-up">
      <div className="mb-8">
        <span className="inline-flex items-center gap-2 rounded-full bg-gold-100 px-3 py-1 text-xs font-semibold text-gold-700">
          <Sparkles className="h-3.5 w-3.5" /> Open for applications
        </span>
        <h1 className="mt-3 font-display text-4xl font-semibold text-forest-950">Available tenders</h1>
        <p className="mt-1 text-forest-900/60">Choose a crop, propose your acreage, and secure a guaranteed buyer.</p>
      </div>

      {loading ? (
        <Spinner label="Loading tenders…" />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : contracts.length === 0 ? (
        <EmptyState icon={Wheat} title="No open tenders right now" text="New contracts are posted each season. Check back soon." />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {contracts.map((c) => (
            <article
              key={c.PostID}
              className="group relative h-[420px] overflow-hidden rounded-3xl shadow-soft transition duration-500 hover:-translate-y-1.5 hover:shadow-2xl"
            >
              <img
                src={c.ImageURL || FALLBACK_IMG}
                alt={c.CropName}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/10 to-transparent" />

              <div className="absolute left-4 top-4">
                <span className="glass-dark inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-white">
                  <Clock className="h-3.5 w-3.5 text-gold-300" /> {c.ExpectedDurationDays} days
                </span>
              </div>

              <div className="glass-dark absolute inset-x-3 bottom-3 rounded-2xl p-5 text-white">
                <h3 className="font-display text-2xl font-semibold">{c.CropName}</h3>
                <div className="mt-3 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-white/60">Guaranteed price</p>
                    <p className="font-display text-2xl font-semibold text-gold-300">
                      {formatKES(c.PricePerKg)}
                      <span className="text-sm font-normal text-white/70"> /kg</span>
                    </p>
                  </div>
                  {c.HasApplied ? (
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white">
                      <CheckCircle2 className="h-4 w-4 text-emerald-300" /> Applied
                    </span>
                  ) : (
                    <button onClick={() => setSelected(c)} className="btn-gold px-4 py-2.5">
                      <Sprout className="h-4 w-4" /> Apply
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {selected && (
        <ApplyModal contract={selected} onClose={() => setSelected(null)} onSuccess={markApplied} />
      )}
    </div>
  );
}
