'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { buildDetail, nearbyOf } from '@/lib/detail';
import { buildNear } from '@/lib/near';
import { Breadcrumbs } from './Breadcrumbs';
import { InstitutionView } from './InstitutionView';
import { useAutoLocate, useLocation } from './LocationProvider';

/** Ficha de un lugar "cercano" (id n…): depende de la ubicación, así que se arma en el navegador. */
export function NearInstitution({ id }: { id: string }) {
  const { pos } = useLocation();
  useAutoLocate();
  const near = useMemo(() => buildNear(pos), [pos]);
  const place = near.find((x) => x.id === id);

  if (!place) {
    return (
      <>
        <Breadcrumbs items={[{ label: 'Directorio', href: '/directorio' }, { label: 'Institución no encontrada' }]} />
        <h1 className="h-page">Institución no encontrada</h1>
        <p style={{ marginTop: 16 }}>
          <Link href="/directorio">Volver al directorio</Link>
        </p>
      </>
    );
  }
  return (
    <>
      <Breadcrumbs items={[{ label: 'Directorio', href: '/directorio' }, { label: place.name }]} />
      <InstitutionView det={buildDetail(place)} nearby={nearbyOf(place, near)} user={pos} />
    </>
  );
}
