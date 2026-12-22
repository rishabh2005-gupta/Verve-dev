import { BRAND } from '../../config/brand';

// Official VERVE logo with true transparent background for both light and dark modes.
// Uses pure PNG alpha transparency so there is never a visible background box behind the logo.
export function VerveLogo({ size = 'md', showWordmark = true, showTagline = false, className = '' }) {
  if (BRAND.officialLogoUrl) {
    const dims = {
      sm: 'h-10 w-auto',
      md: 'h-14 w-auto',
      lg: 'h-24 w-auto',
      hero: 'h-36 sm:h-44 w-auto',
    };

    const imgClass = `${dims[size] || dims.md} object-contain select-none`;

    return (
      <div className={`inline-flex items-center justify-center shrink-0 ${className}`}>
        <img
          src={BRAND.officialLogoUrl}
          alt={`${BRAND.name} — ${BRAND.tagline}`}
          className={`${imgClass} dark:hidden`}
        />
        <img
          src={BRAND.officialLogoDarkUrl || BRAND.officialLogoUrl}
          alt={`${BRAND.name} — ${BRAND.tagline}`}
          className={`${imgClass} hidden dark:block`}
        />
      </div>
    );
  }

  return (
    <div className={`inline-flex flex-col ${className}`}>
      {showWordmark && (
        <span
          style={{ fontFamily: 'var(--font-display)' }}
          className="text-2xl font-bold tracking-[0.2em] text-[#481C37] dark:text-[#FAF3EC]"
        >
          {BRAND.name}
        </span>
      )}
      {showTagline && (
        <span className="mt-1 text-xs text-[#6E5664] dark:text-[#C5B3BC]">{BRAND.tagline}</span>
      )}
    </div>
  );
}
