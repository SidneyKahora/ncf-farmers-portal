import { useEffect, useRef, useState } from 'react';
import { Leaf } from 'lucide-react';

/** Fades + lifts its children in the first time they scroll into view. */
export function Reveal({ children, delay = 0, className = '' }) {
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

export function SectionHeading({ eyebrow, title, text, light = false, center = true }) {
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
