'use client';

import { scrollBehavior } from '@/lib/scroll';
import { LocateIcon } from './Icons';
import { useLocation } from './LocationProvider';

export function LocateAndGoButton() {
  const { locate } = useLocation();
  return (
    <button
      type="button"
      className="b b-lg b-dark"
      onClick={() => {
        locate();
        document.getElementById('cerca')?.scrollIntoView({ behavior: scrollBehavior() });
      }}
    >
      <LocateIcon />
      <span>Ver lo que hay cerca</span>
    </button>
  );
}
