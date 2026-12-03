// ═══════════════════════════════════════
// MaxxCity Mart brand marks
// ═══════════════════════════════════════
// The hexagon mark is the real logo artwork (public/brand/). The wordmark is
// typeset rather than an image so it stays crisp at every size and can sit on
// light or dark backgrounds: "Maxx" in ink, "City" in brand blue, "MART" in
// brand green — the same split as the logo.

import Image from 'next/image';
import { cn } from '@/lib/utils';

export function BrandMark({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <Image
      src="/brand/maxxcity-mark.png"
      alt="MaxxCity Mart"
      width={size}
      height={size}
      priority
      className={cn('shrink-0 select-none', className)}
    />
  );
}

/** The mark on a white tile, for dark or coloured backgrounds. */
export function BrandTile({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-black/5',
        className
      )}
      style={{ width: size, height: size }}
    >
      <BrandMark size={Math.round(size * 0.82)} />
    </span>
  );
}

export function BrandWordmark({
  className,
  tone = 'light',
  showMart = true,
  tagline = false,
}: {
  className?: string;
  /** `dark` for use on navy or gradient backgrounds. */
  tone?: 'light' | 'dark';
  showMart?: boolean;
  tagline?: boolean;
}) {
  const dark = tone === 'dark';
  return (
    <span className={cn('inline-flex flex-col leading-none font-brand', className)}>
      <span className="font-extrabold tracking-tight">
        <span className={dark ? 'text-white' : 'text-brand-ink'}>Maxx</span>
        <span className={dark ? 'text-[#7DB8F2]' : 'text-brand-blue'}>City</span>
      </span>
      {showMart && (
        <span
          className={cn(
            'mt-[0.25em] text-[0.42em] font-bold tracking-[0.55em]',
            dark ? 'text-[#7FD3A3]' : 'text-brand-green'
          )}
        >
          MART
        </span>
      )}
      {tagline && (
        <span
          className={cn(
            'mt-[0.5em] text-[0.32em] font-semibold italic tracking-wide',
            dark ? 'text-white/70' : 'text-brand-teal'
          )}
        >
          maxx saving · maxx value
        </span>
      )}
    </span>
  );
}
