import type { PlaceType } from './types';

/** Color de marcador por tipo de lugar. Los valores viven como variables CSS en globals.css. */
export const TYPE_COLOR: Record<PlaceType, { bg: string; fg: string }> = {
  hospital: { bg: 'var(--type-hospital)', fg: 'var(--type-fg)' },
  clinica: { bg: 'var(--type-clinica)', fg: 'var(--type-fg)' },
  policlinico: { bg: 'var(--type-policlinico)', fg: 'var(--type-fg)' },
  posta: { bg: 'var(--type-posta)', fg: 'var(--type-fg)' },
  bomberos: { bg: 'var(--type-bomberos)', fg: 'var(--type-fg)' },
  comisaria: { bg: 'var(--type-comisaria)', fg: 'var(--type-fg)' },
  farmacia: { bg: 'var(--type-farmacia)', fg: 'var(--type-farmacia-fg)' },
  veterinaria: { bg: 'var(--type-veterinaria)', fg: 'var(--type-fg)' },
  ambulancia: { bg: 'var(--type-ambulancia)', fg: 'var(--type-fg)' }
};
