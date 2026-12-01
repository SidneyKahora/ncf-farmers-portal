import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  GraduationCap,
  Handshake,
  LockKeyhole,
  PackageCheck,
  Play,
  ShieldCheck,
  Tractor,
  Wheat,
} from 'lucide-react';
import api, { getErrorMessage } from '../api.js';
import { EmptyState, ErrorState, Spinner } from '../components/ui.jsx';
import Logo from '../components/Logo.jsx';
import TenderCard from '../components/TenderCard.jsx';
import RegistrationFlow from '../components/RegistrationFlow.jsx';
import { Reveal, SectionHeading } from '../components/Reveal.jsx';

/* ------------------------------------------------------------------ */
/* Content - swap these for real assets/copy                           */
/* ------------------------------------------------------------------ */

// Paste a YouTube/Vimeo *embed* URL here, e.g. 'https://www.youtube.com/embed/XXXXXXXXXXX'
const PROMO_VIDEO_URL = 'https://www.youtube.com/embed/SQHIQoJJdjw';

const VIDEO_POSTER =
  'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1800&q=80';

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
    text: 'Clear records of your contracts, quantities and deliveries from planting to harvest.',
  },
];

/* ------------------------------------------------------------------ */
/* Navbar                                                              */
/* ------------------------------------------------------------------ */

function Navbar() {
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
        <a href="#top" aria-label="Njoro Canning home" className="flex items-center">
          <Logo className="h-10 sm:h-12" />
        </a>

        <nav className="hidden items-center gap-8 text-sm font-medium text-white/80 md:flex">
          <a href="#why" className="transition hover:text-gold-300">Why partner</a>
          <a href="#tenders" className="transition hover:text-gold-300">Open tenders</a>
          <a href="#register" className="transition hover:text-gold-300">Register</a>
        </nav>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* 1. Hero with background slideshow                                   */
/* ------------------------------------------------------------------ */

function Hero({ openCount }) {
  const [active, setActive] = useState(0);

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
  }, [active]);

  return (
    <section id="top" className="relative flex min-h-screen items-center overflow-hidden bg-forest-950">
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
            <a href="#register" className="glass-dark inline-flex items-center gap-2 rounded-2xl px-7 py-4 text-base font-semibold text-white transition duration-300 hover:bg-white/20">
              Register as a farmer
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
/* 4. Public tenders board (read-only, no prices)                      */
/* ------------------------------------------------------------------ */

function TendersBoard({ tenders, loading, error, onRetry }) {
  const linkCls = 'inline-flex items-center gap-1.5 text-sm font-semibold text-white transition hover:gap-2.5 hover:text-gold-300';

  return (
    <section id="tenders" className="relative bg-stone-100 px-5 py-24 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <SectionHeading
            eyebrow="Open tenders"
            title="Crops we're contracting right now"
            text="Register your farm and our team will contact you about the crops that suit your land."
          />
        </Reveal>

        {loading ? (
          <Spinner label="Loading tenders…" />
        ) : error ? (
          <ErrorState message={error} onRetry={onRetry} />
        ) : tenders.length === 0 ? (
          <EmptyState icon={Wheat} title="No open tenders right now" text="New contracts are posted each season. Register below and we'll be in touch." />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {tenders.map((t, i) => (
              <Reveal key={t.PostID} delay={(i % 4) * 100}>
                <TenderCard image={t.ImageURL} title={t.CropName} days={t.ExpectedDurationDays} className="h-[380px]">
                  <a href="#register" className={linkCls}>
                    Register to partner <ArrowRight className="h-4 w-4" />
                  </a>
                </TenderCard>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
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
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-gold-300 transition hover:bg-white/15 hover:text-gold-200"
        >
          <LockKeyhole className="h-3.5 w-3.5" />
          Admin login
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
      <RegistrationFlow />
      <Footer />
    </div>
  );
}