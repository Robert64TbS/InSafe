import type { PlaceType } from './types';

/** Color de marcador por tipo de lugar. Los valores viven como variables CSS en globals.css. */
export const TYPE_COLOR: Record<PlaceType, { bg: string; fg: string }> = {
  hospital: { bg: 'var(--type-hospital)', fg: 'var(--color-bg)' },
  clinica: { bg: 'var(--type-clinica)', fg: 'var(--color-bg)' },
  policlinico: { bg: 'var(--type-policlinico)', fg: 'var(--color-bg)' },
  posta: { bg: 'var(--type-posta)', fg: 'var(--color-bg)' },
  bomberos: { bg: 'var(--type-bomberos)', fg: 'var(--color-bg)' },
  comisaria: { bg: 'var(--type-comisaria)', fg: 'var(--color-bg)' },
  farmacia: { bg: 'var(--type-farmacia)', fg: 'var(--type-farmacia-fg)' },
  veterinaria: { bg: 'var(--type-veterinaria)', fg: 'var(--color-bg)' }
};
