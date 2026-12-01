import { Clock } from 'lucide-react';

export const FALLBACK_TENDER_IMG = '/crops/fallback.jpg';

/**
 * Image-led tender card shared by the landing page, the farmer portal and the admin preview.
 * Public cards never show a price: crop image, crop name and a "Contracting Now" badge only.
 * `children` renders under the name (a link or button).
 * The duration badge is solid dark so it stays legible on bright photos (sweet corn, garlic...).
 */
export default function TenderCard({ image, title, days, children, className = 'h-[400px]' }) {
  return (
    <article className={`group relative overflow-hidden rounded-3xl shadow-soft transition duration-500 hover:-translate-y-1.5 hover:shadow-2xl ${className}`}>
      <img
        src={image || FALLBACK_TENDER_IMG}
        alt={title}
        loading="lazy"
        onError={(e) => {
          if (!e.currentTarget.src.endsWith(FALLBACK_TENDER_IMG)) e.currentTarget.src = FALLBACK_TENDER_IMG;
        }}
        className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/10 to-transparent" />

      <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-md bg-black/60 px-2 py-1 text-xs font-semibold text-white backdrop-blur-sm">
        <Clock className="h-3.5 w-3.5 text-gold-300" /> {days ? `${days} days` : '— days'}
      </span>

      <div className="glass-dark absolute inset-x-3 bottom-3 rounded-2xl p-5 text-white">
        <span className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-forest-950">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping-slow rounded-full bg-forest-900 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-forest-900" />
          </span>
          Contracting Now
        </span>
        <h3 className="mt-3 font-display text-2xl font-semibold">{title}</h3>
        {children && <div className="mt-3">{children}</div>}
      </div>
    </article>
  );
}
