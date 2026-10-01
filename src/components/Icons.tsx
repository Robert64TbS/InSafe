import type { SVGProps } from 'react';

const base = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

export function PhoneIcon({ size = 16, ...p }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={2} {...p}>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

export function ArrowIcon({ size = 18, ...p }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={2.2} {...p}>
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

export function LocateIcon({ size = 18, ...p }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={2} {...p}>
      <polygon points="3 11 22 2 13 21 11 13 3 11" />
    </svg>
  );
}

// Iconos de Lucide (https://lucide.dev), el set que pide el sistema de diseño.
export function CrosshairIcon({ size = 20, ...p }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={2} {...p}>
      <line x1="2" x2="5" y1="12" y2="12" />
      <line x1="19" x2="22" y1="12" y2="12" />
      <line x1="12" x2="12" y1="2" y2="5" />
      <line x1="12" x2="12" y1="19" y2="22" />
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="2" fill="currentColor" />
    </svg>
  );
}

export function MapPinnedIcon({ size = 20, ...p }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={2} {...p}>
      <path d="M18 8c0 3.613-3.869 7.429-5.393 8.795a1 1 0 0 1-1.214 0C9.87 15.429 6 11.613 6 8a6 6 0 0 1 12 0" />
      <circle cx="12" cy="8" r="2" />
      <path d="M8.714 14h-3.71a1 1 0 0 0-.948.683l-2.004 6A1 1 0 0 0 3 22h18a1 1 0 0 0 .948-1.316l-2-6a1 1 0 0 0-.949-.684h-3.712" />
    </svg>
  );
}

export function MaximizeIcon({ size = 20, ...p }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={2} {...p}>
      <path d="M8 3H5a2 2 0 0 0-2 2v3" />
      <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
      <path d="M3 16v3a2 2 0 0 0 2 2h3" />
      <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
    </svg>
  );
}

export function MinimizeIcon({ size = 20, ...p }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={2} {...p}>
      <path d="M8 3v3a2 2 0 0 1-2 2H3" />
      <path d="M21 8h-3a2 2 0 0 1-2-2V3" />
      <path d="M3 16h3a2 2 0 0 1 2 2v3" />
      <path d="M16 21v-3a2 2 0 0 1 2-2h3" />
    </svg>
  );
}

export function PlayIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="var(--color-bg)" aria-hidden>
      <polygon points="7 4 20 12 7 20 7 4" />
    </svg>
  );
}
