/**
 * Official Njoro Canning logo. Replace frontend/public/njoro-logo.png with the real file
 * (a PNG with a transparent background; this tag adds no background of its own).
 * It sits on dark green bars, so use a version that reads on dark backgrounds.
 */
export const LOGO_SRC = '/njoro-logo.png';

export default function Logo({ className = 'h-10' }) {
  return <img src={LOGO_SRC} alt="Njoro Canning" draggable={false} className={`w-auto select-none object-contain ${className}`} />;
}
