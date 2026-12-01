import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  GraduationCap,
  Handshake,
  Leaf,
  Loader2,
  LockKeyhole,
  MapPin,
  PackageCheck,
  Phone,
  Play,
  Scale,
  ShieldCheck,
  Sprout,
  Tractor,
  User,
  Wheat,
} from 'lucide-react';
import api, { formatKES, getErrorMessage } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { EmptyState, ErrorState, Spinner } from '../components/ui.jsx';

/* ------------------------------------------------------------------ */
/* Content - swap these for real assets/copy                           */
/* ------------------------------------------------------------------ */

// Paste a YouTube/Vimeo *embed* URL here, e.g. 'https://www.youtube.com/embed/XXXXXXXXXXX'
const PROMO_VIDEO_URL = '';

const VIDEO_POSTER =
  'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1800&q=80';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80';

const SLIDES = [
  { label: 'Sunrise farmland', src: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=2000&q=80' },
  { label: 'Ripe tomatoes', src: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=2000&q=80' },
  { label: 'Green fields', src: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=2000&q=80' },
  { label: 'Sweet corn harvest', src: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=2000&q=80' },
];

const VALUES = [
  {
    icon: PackageCheck,
    title: 'Farm inputs',
    text: 'Start the season prepared with access to the inputs your contracted crop needs to thrive.',
  },
  {
    icon: Handshake,
    title: 'Guaranteed market',
    text: 'Plant knowing who is buying. Every contract fixes your price per kilo before you sow.',
  },
  {
    icon: GraduationCap,
    title: 'Agricultural support',
    text: 'Practical guidance from field to harvest, so your yield and quality meet the cannery standard.',
  },
  {
    icon: ShieldCheck,
    title: 'Transparent tracking',
    text: 'See your contracts, quantities and values in your farmer portal, any time, from your phone.',
  },
];

const CROP_SUGGESTIONS = ['Tomatoes', 'French Beans', 'Sweet Corn', 'Pineapples', 'Peas', 'Carrots'];

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

/** Fades + lifts its children in the first time they scroll into view. */
function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
        shown ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}

function SectionHeading({ eyebrow, title, text, light = false, center = true }) {
  return (
    <div className={`mb-12 max-w-2xl ${center ? 'mx-auto text-center' : ''}`}>
      <span
        className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-widest ${
          light ? 'bg-white/10 text-gold-300 ring-1 ring-white/15' : 'bg-gold-100 text-gold-700'
        }`}
      >
        <Leaf className="h-3.5 w-3.5" /> {eyebrow}
      </span>
      <h2 className={`mt-4 font-display text-4xl font-semibold leading-tight sm:text-5xl ${light ? 'text-white' : 'text-forest-950'}`}>
        {title}
      </h2>
      {text && <p className={`mt-4 text-lg ${light ? 'text-white/70' : 'text-forest-900/60'}`}>{text}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Navbar                                                              */
/* ------------------------------------------------------------------ */

function Navbar() {
  const { isAuthenticated } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled ? 'border-b border-white/10 bg-forest-950/70 py-3 shadow-soft backdrop-blur-xl' : 'py-5'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
        <a href="#top" className="flex items-center gap-3 text-white">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-300 to-gold-500 text-forest-950 shadow-glow">
            <Leaf className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-semibold leading-tight">
            Njoro Canning
            <span className="hidden text-[10px] font-sans font-medium uppercase tracking-[0.25em] text-gold-300 sm:block">Farmer Partners</span>
          </span>
        </a>

        <nav className="hidden items-center gap-8 text-sm font-medium text-white/80 md:flex">
          <a href="#why" className="transition hover:text-gold-300">Why partner</a>
          <a href="#tenders" className="transition hover:text-gold-300">Open tenders</a>
          <a href="#pitch" className="transition hover:text-gold-300">Pitch your produce</a>
        </nav>

        <Link
          to={isAuthenticated ? '/portal' : '/login'}
          className="glass-dark inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold text-white transition duration-300 hover:bg-white/20"
        >
          <LockKeyhole className="h-4 w-4 text-gold-300" />
          {isAuthenticated ? 'My portal' : 'Farmer login'}
        </Link>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* 1. Hero with background slideshow                                   */
/* ------------------------------------------------------------------ */

function Hero({ openCount }) {
  const [active, setActive] = useState(0);

  // Preload so the cross-fade never flashes an empty frame
  useEffect(() => {
    SLIDES.forEach((s) => {
      const img = new Image();
      img.src = s.src;
    });
  }, []);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = setInterval(() => setActive((n) => (n + 1) % SLIDES.length), 6500);
    return () => clearInterval(id);
  }, [active]); // restarting on `active` means a manual click resets the timer

  return (
    <section id="top" className="relative flex min-h-screen items-center overflow-hidden bg-forest-950">
      {/* Slides: opacity cross-fades in 1.5s while a slow 9s zoom runs underneath */}
      {SLIDES.map((s, idx) => (
        <img
          key={s.src}
          src={s.src}
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full object-cover [transition:opacity_1500ms_ease-in-out,transform_9000ms_linear] motion-reduce:scale-100 ${
            idx === active ? 'scale-110 opacity-100' : 'scale-100 opacity-0'
          }`}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/60 to-forest-950/30" />
      <div className="absolute inset-0 bg-gradient-to-r from-forest-950/80 via-forest-950/30 to-transparent" />
      <div className="pointer-events-none absolute -right-20 top-1/4 h-96 w-96 rounded-full bg-gold-400/20 blur-3xl" />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-28 pt-32 sm:px-8">
        <div className="max-w-3xl">
          <span
            className="glass-dark inline-flex animate-fade-up items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold text-white"
            style={{ animationDelay: '100ms' }}
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping-slow rounded-full bg-gold-400 opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-gold-400" />
            </span>
            {openCount > 0 ? `${openCount} tender${openCount === 1 ? '' : 's'} open for applications` : 'Partnering with Kenyan farmers'}
          </span>

          <h1
            className="mt-6 animate-fade-up font-display text-5xl font-semibold leading-[1.05] text-white sm:text-6xl lg:text-7xl"
            style={{ animationDelay: '250ms' }}
          >
            Grow your future with <span className="bg-gradient-to-r from-gold-200 to-gold-400 bg-clip-text text-transparent">Njoro Canning.</span>
          </h1>

          <p className="mt-6 max-w-xl animate-fade-up text-lg text-white/80 sm:text-xl" style={{ animationDelay: '400ms' }}>
            Plant with a buyer already waiting. Secure a fair price per kilo, get the support you need, and watch your farm grow into a business.
          </p>

          <div className="mt-10 flex animate-fade-up flex-wrap gap-4" style={{ animationDelay: '550ms' }}>
            <a href="#tenders" className="btn-gold px-7 py-4 text-base">
              Browse open tenders <ArrowRight className="h-4 w-4" />
            </a>
            <a href="#pitch" className="glass-dark inline-flex items-center gap-2 rounded-2xl px-7 py-4 text-base font-semibold text-white transition duration-300 hover:bg-white/20">
              Pitch your produce
            </a>
          </div>
        </div>
      </div>

      {/* Slide indicators */}
      <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 items-center gap-2">
        {SLIDES.map((s, idx) => (
          <button
            key={s.src}
            onClick={() => setActive(idx)}
            aria-label={`Show slide: ${s.label}`}
            className={`h-1.5 rounded-full transition-all duration-500 ${idx === active ? 'w-10 bg-gold-400' : 'w-4 bg-white/40 hover:bg-white/70'}`}
          />
        ))}
      </div>
      <a href="#video" aria-label="Scroll down" className="absolute bottom-6 right-8 hidden animate-bounce text-white/70 hover:text-white sm:block">
        <ChevronDown className="h-6 w-6" />
      </a>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Promo video                                                      */
/* ------------------------------------------------------------------ */

function VideoSection() {
  const [playing, setPlaying] = useState(false);
  const [soon, setSoon] = useState(false);

  const handlePlay = () => {
    if (PROMO_VIDEO_URL) setPlaying(true);
    else setSoon(true);
  };

  return (
    <section id="video" className="relative overflow-hidden bg-forest-950 px-5 py-24 sm:px-8">
      <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-forest-500/20 blur-3xl" />
      <div className="relative mx-auto max-w-5xl">
        <Reveal>
          <SectionHeading
            light
            eyebrow="Our story"
            title="See what partnering with us looks like"
            text="A short introduction to Njoro Canning Factory and the farmers we grow with."
          />
        </Reveal>

        <Reveal delay={150}>
          <div className="relative aspect-video overflow-hidden rounded-3xl border border-white/10 bg-forest-900 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)] ring-1 ring-gold-400/20">
            {playing ? (
              <iframe
                src={`${PROMO_VIDEO_URL}${PROMO_VIDEO_URL.includes('?') ? '&' : '?'}autoplay=1`}
                title="Njoro Canning Factory introduction"
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                className="absolute inset-0 h-full w-full"
              />
            ) : (
              <>
                <img src={VIDEO_POSTER} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-70" />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/30 to-forest-950/40" />

                <div className="absolute inset-0 flex flex-col items-center justify-center gap-5">
                  <button onClick={handlePlay} aria-label="Play introduction video" className="group relative">
                    <span className="absolute inset-0 animate-ping-slow rounded-full bg-gold-400/40" />
                    <span className="relative flex h-24 w-24 items-center justify-center rounded-full border border-white/30 bg-white/15 shadow-glow backdrop-blur-xl transition duration-300 group-hover:scale-110 group-hover:bg-gold-400">
                      <Play className="ml-1 h-9 w-9 fill-white text-white transition group-hover:fill-forest-950 group-hover:text-forest-950" />
                    </span>
                  </button>
                  <p className="glass-dark rounded-full px-4 py-1.5 text-sm font-medium text-white" role="status">
                    {soon ? 'Promo video coming soon' : 'Watch the introduction'}
                  </p>
                </div>
              </>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Value proposition                                                */
/* ------------------------------------------------------------------ */

function ValueSection() {
  return (
    <section id="why" className="relative overflow-hidden bg-gradient-to-b from-stone-50 to-stone-100 px-5 py-24 sm:px-8">
      <div className="pointer-events-none absolute -left-24 top-20 h-80 w-80 rounded-full bg-gold-300/20 blur-3xl" />
      <div className="relative mx-auto max-w-7xl">
        <Reveal>
          <SectionHeading
            eyebrow="Why partner with us"
            title="More than a buyer. A partner in your harvest."
            text="Our mission is simple: give farmers the certainty, tools and support to grow crops that feed the nation's tables."
          />
        </Reveal>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 100}>
              <div className="glass group relative h-full overflow-hidden rounded-3xl p-7 transition duration-500 hover:-translate-y-2 hover:bg-white/80 hover:shadow-2xl">
                <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gold-300/0 blur-2xl transition duration-500 group-hover:bg-gold-300/40" />
                <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-forest-600 to-forest-900 text-gold-300 shadow-soft transition duration-500 group-hover:rotate-6 group-hover:scale-110">
                  <Icon className="h-7 w-7" />
                </div>
                <h3 className="relative mt-6 font-display text-2xl font-semibold text-forest-950">{title}</h3>
                <p className="relative mt-2 text-sm leading-relaxed text-forest-900/65">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Public tenders board (read-only)                                 */
/* ------------------------------------------------------------------ */

function TendersBoard({ tenders, loading, error, onRetry }) {
  const { isAuthenticated } = useAuth();

  return (
    <section id="tenders" className="relative bg-stone-100 px-5 py-24 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <SectionHeading
            eyebrow="Open tenders"
            title="Contracts you can apply for today"
            text="Every tender shows its guaranteed price and growing period up front. Sign in to apply."
          />
        </Reveal>

        {loading ? (
          <Spinner label="Loading tenders…" />
        ) : error ? (
          <ErrorState message={error} onRetry={onRetry} />
        ) : tenders.length === 0 ? (
          <EmptyState icon={Wheat} title="No open tenders right now" text="New contracts are posted each season. Check back soon, or pitch your produce below." />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {tenders.map((t, i) => (
              <Reveal key={t.PostID} delay={(i % 4) * 100}>
                <article className="group relative h-[380px] overflow-hidden rounded-3xl shadow-soft transition duration-500 hover:-translate-y-1.5 hover:shadow-2xl">
                  <img
                    src={t.ImageURL || FALLBACK_IMG}
                    alt={t.CropName}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/10 to-transparent" />

                  <span className="glass-dark absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-white">
                    <Clock className="h-3.5 w-3.5 text-gold-300" /> {t.ExpectedDurationDays} days
                  </span>

                  <div className="glass-dark absolute inset-x-3 bottom-3 rounded-2xl p-4 text-white">
                    <h3 className="font-display text-xl font-semibold">{t.CropName}</h3>
                    <p className="mt-2 text-[11px] uppercase tracking-wider text-white/60">Guaranteed price</p>
                    <p className="font-display text-2xl font-semibold text-gold-300">
                      {formatKES(t.PricePerKg)}
                      <span className="text-sm font-normal text-white/70"> /kg</span>
                    </p>
                    <Link
                      to={isAuthenticated ? '/portal/contracts' : '/login'}
                      state={{ from: { pathname: '/portal/contracts' } }}
                      className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-white transition hover:gap-2.5 hover:text-gold-300"
                    >
                      {isAuthenticated ? 'Apply in your portal' : 'Sign in to apply'} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Pitch your produce                                               */
/* ------------------------------------------------------------------ */

const EMPTY_FORM = { fullName: '', crop: '', quantityKg: '', location: '', phone: '', website: '' };

function PitchSection() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    const qty = Number(form.quantityKg);
    if (form.crop.trim().length < 2) return setError('Tell us which crop you grow.');
    if (!Number.isFinite(qty) || qty <= 0) return setError('Enter the quantity you can supply, in kilograms.');
    if (form.location.trim().length < 2) return setError('Tell us where your farm is located.');
    if (form.phone.replace(/\D/g, '').length < 9) return setError('Enter a valid phone number so we can reach you.');

    setSubmitting(true);
    try {
      await api.post('/public/pitch', {
        fullName: form.fullName,
        crop: form.crop,
        quantityKg: qty,
        location: form.location,
        phone: form.phone,
        website: form.website, // honeypot, always empty for real users
      });
      setDone(true);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="pitch" className="relative overflow-hidden bg-gradient-to-br from-forest-900 via-forest-950 to-forest-950 px-5 py-24 sm:px-8">
      <div className="pointer-events-none absolute -right-24 top-10 h-96 w-96 rounded-full bg-gold-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -left-24 bottom-0 h-96 w-96 rounded-full bg-forest-500/20 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
        <Reveal>
          <SectionHeading
            light
            center={false}
            eyebrow="Pitch your produce"
            title="Already growing something great? Tell us."
            text="Flip the tender process around. List what you grow and how much you can supply, and our team will review it for upcoming demand."
          />
          <ul className="space-y-4 text-white/80">
            {[
              { icon: Sprout, text: 'Tell us the crop and the quantity you can deliver.' },
              { icon: MapPin, text: 'Share your location so we can plan collection.' },
              { icon: Phone, text: 'We review every pitch and contact you if it fits.' },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-4">
                <span className="glass-dark flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-gold-300">
                  <Icon className="h-5 w-5" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={150}>
          <div className="rounded-3xl border border-white/30 bg-white/80 p-7 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:p-9">
            {done ? (
              <div className="flex flex-col items-center gap-4 py-8 text-center" role="status">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <CheckCircle2 className="h-11 w-11" />
                </div>
                <h3 className="font-display text-3xl font-semibold text-forest-950">Pitch received</h3>
                <p className="max-w-sm text-sm text-forest-900/65">
                  Thank you! Our team will review your produce and contact you on the number you provided.
                </p>
                <button onClick={() => setDone(false)} className="btn-gold mt-2">
                  Pitch another crop
                </button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="space-y-5">
                <h3 className="font-display text-2xl font-semibold text-forest-950">Your produce listing</h3>

                {/* Honeypot: hidden from people and assistive tech */}
                <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
                  <label>
                    Website
                    <input type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
                  </label>
                </div>

                <Field icon={User} label="Your name (optional)">
                  <input type="text" autoComplete="name" placeholder="Grace Wanjiru" value={form.fullName} onChange={set('fullName')} className="input pl-11" />
                </Field>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field icon={Sprout} label="Crop">
                    <input type="text" list="crop-suggestions" placeholder="e.g. Tomatoes" value={form.crop} onChange={set('crop')} className="input pl-11" />
                    <datalist id="crop-suggestions">
                      {CROP_SUGGESTIONS.map((c) => (
                        <option key={c} value={c} />
                      ))}
                    </datalist>
                  </Field>
                  <Field icon={Scale} label="Quantity (kg)">
                    <input type="number" min="0" step="any" inputMode="decimal" placeholder="e.g. 2000" value={form.quantityKg} onChange={set('quantityKg')} className="input pl-11" />
                  </Field>
                </div>

                <Field icon={MapPin} label="Farm location">
                  <input type="text" autoComplete="address-level2" placeholder="Town / ward, County" value={form.location} onChange={set('location')} className="input pl-11" />
                </Field>

                <Field icon={Phone} label="Phone number">
                  <input type="tel" inputMode="tel" autoComplete="tel" placeholder="0712 345 678" value={form.phone} onChange={set('phone')} className="input pl-11" />
                </Field>

                {error && (
                  <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                    {error}
                  </div>
                )}

                <button type="submit" disabled={submitting} className="btn-gold w-full py-3.5">
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                    </>
                  ) : (
                    <>
                      Submit for review <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
                <p className="text-center text-xs text-forest-900/50">We only use your details to review this pitch and contact you about it.</p>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Field({ icon: Icon, label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-forest-800">{label}</span>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-4 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-forest-700/60" />
        {children}
      </div>
    </label>
  );
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

function Footer() {
  return (
    <footer className="bg-forest-950 px-5 py-10 text-white/60 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-sm sm:flex-row">
        <div className="flex items-center gap-2 text-white">
          <Tractor className="h-5 w-5 text-gold-400" />
          <span className="font-display font-semibold">Njoro Canning Factory</span>
        </div>
        <p>© {new Date().getFullYear()} Njoro Canning Factory. All rights reserved.</p>
        <Link to="/login" className="font-semibold text-gold-300 transition hover:text-gold-200">
          Farmer login
        </Link>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function LandingPage() {
  const [tenders, setTenders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTenders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/public/tenders');
      setTenders(data);
    } catch (err) {
      setError(getErrorMessage(err, 'We could not load the tenders right now.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTenders();
  }, [loadTenders]);

  // Smooth in-page anchor scrolling, only while this page is mounted
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = 'smooth';
    return () => {
      root.style.scrollBehavior = previous;
    };
  }, []);

  return (
    <div className="min-h-screen bg-stone-50">
      <Navbar />
      <Hero openCount={tenders.length} />
      <VideoSection />
      <ValueSection />
      <TendersBoard tenders={tenders} loading={loading} error={error} onRetry={loadTenders} />
      <PitchSection />
      <Footer />
    </div>
  );
}
