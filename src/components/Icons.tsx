import type { ReactNode, SVGProps } from 'react';
import type { PlaceType } from '@/lib/types';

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

export function SolIcon({ size = 18, ...p }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={2} {...p}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

export function LunaIcon({ size = 18, ...p }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={2} {...p}>
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

/** Medio círculo relleno: el tema sigue al del sistema. */
export function AutoTemaIcon({ size = 18, ...p }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={2} {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" />
    </svg>
  );
}

/* Íconos de la barra inferior y de la hoja "Más". Trazo 2, como el resto. */
export function UbicacionIcon({ size = 22, ...p }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={2} {...p}>
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

export function BuscarIcon({ size = 22, ...p }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={2} {...p}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function AuxiliosIcon({ size = 22, ...p }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={2} {...p}>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  );
}

export function MenuIcon({ size = 22, ...p }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={2} {...p}>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

export function CerrarIcon({ size = 20, ...p }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={2} {...p}>
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

export function HuellaIcon({ size = 20, ...p }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={2} {...p}>
      <circle cx="11" cy="4" r="2" />
      <circle cx="18" cy="8" r="2" />
      <circle cx="20" cy="16" r="2" />
      <path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z" />
    </svg>
  );
}

export function MasIcon({ size = 20, ...p }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={2} {...p}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function DocumentoIcon({ size = 20, ...p }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={2} {...p}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 2v6h6M8 13h8M8 17h5" />
    </svg>
  );
}

export function SiguienteIcon({ size = 18, ...p }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={2} {...p}>
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

/* Íconos por tipo de lugar, de Lucide (licencia ISC). Siempre van junto al nombre del tipo: nunca solos. */
const TRAZOS_TIPO: Record<PlaceType, ReactNode> = {
  hospital: (
    <>
      <path d="M12 6v4M14 14h-4M14 18h-4M14 8h-4" />
      <path d="M18 12h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h2" />
      <path d="M18 22V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v18" />
    </>
  ),
  clinica: (
    <>
      <path d="M11 2v2M5 2v2" />
      <path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1" />
      <path d="M8 15a6 6 0 0 0 12 0v-3" />
      <circle cx="20" cy="10" r="2" />
    </>
  ),
  policlinico: (
    <>
      <path d="M12 11v4M14 13h-4" />
      <path d="M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M18 6v14M6 6v14" />
      <rect width="20" height="14" x="2" y="6" rx="2" />
    </>
  ),
  posta: (
    <>
      <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z" />
      <path d="M12 10v6M9 13h6" />
    </>
  ),
  bomberos: (
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
  ),
  comisaria: (
    <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
  ),
  veterinaria: (
    <>
      <circle cx="11" cy="4" r="2" />
      <circle cx="18" cy="8" r="2" />
      <circle cx="20" cy="16" r="2" />
      <path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z" />
    </>
  ),
  ambulancia: (
    <>
      <path d="M10 10H6M8 8v4M9 18h6" />
      <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
      <path d="M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-1.923-.641a1 1 0 0 1-.578-.502l-1.539-3.076A1 1 0 0 0 16.382 8H14" />
      <circle cx="17" cy="18" r="2" />
      <circle cx="7" cy="18" r="2" />
    </>
  )
};

export function IconoTipo({ tipo, size = 14, ...p }: { tipo: PlaceType; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={2} {...p}>
      {TRAZOS_TIPO[tipo]}
    </svg>
  );
}

/** Triángulo de alerta de Lucide, para los avisos críticos (components/Notice.tsx). */
export function AlertaIcon({ size = 18, ...p }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={2} {...p}>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
      <path d="M12 9v4M12 17h.01" />
    </svg>
  );
}
