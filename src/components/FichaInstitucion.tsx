'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useCarga } from '@/hooks/useDatos';
import { cargarDepartamento } from '@/lib/datos';
import { buildDetail, nearbyOf } from '@/lib/detail';
import { departamentoDeId } from '@/lib/ids';
import { Breadcrumbs } from './Breadcrumbs';
import { EstadoCarga } from './EstadoCarga';
import { InstitutionView } from './InstitutionView';
import { useLocation } from './LocationProvider';

function NoEncontrada() {
  return (
    <>
      <title>Institución no encontrada · InSafe</title>
      <Breadcrumbs items={[{ label: 'Directorio', href: '/directorio' }, { label: 'Institución no encontrada' }]} />
      <h1 className="h-page">Institución no encontrada</h1>
      <p className="prose" style={{ margin: '16px 0' }}>
        El enlace puede estar incompleto o la institución ya no figura en el directorio.
      </p>
      <Link href="/directorio" className="b b-md b-line">Buscar en el directorio</Link>
    </>
  );
}

/** Ficha de /institucion?id=<departamento>-<código>. Lee el archivo del departamento y busca el lugar. */
export function FichaInstitucion() {
  const id = useSearchParams().get('id') ?? '';
  const depto = departamentoDeId(id);
  const { pos, status } = useLocation();
  const [carga, reintentar] = useCarga(depto, () => cargarDepartamento(depto ?? ''));

  if (!depto) return <NoEncontrada />;
  if (carga.estado === 'cargando') return <EstadoCarga estado="cargando" que="la ficha" />;
  if (carga.estado === 'error') {
    if (carga.tipo === 'no-encontrado') return <NoEncontrada />;
    return <EstadoCarga estado="error" tipoError={carga.tipo} onReintentar={reintentar} que="la ficha" />;
  }

  const lugar = carga.datos.find((p) => p.id === id);
  if (!lugar) return <NoEncontrada />;
  return (
    <>
      <title>{`${lugar.name} · InSafe`}</title>
      <Breadcrumbs items={[{ label: 'Directorio', href: '/directorio' }, { label: lugar.name }]} />
      {/* Tu posición solo se muestra si la compartiste; si no, el mapa centra el lugar. */}
      <InstitutionView det={buildDetail(lugar)} nearby={nearbyOf(lugar, carga.datos)} user={status === 'ok' ? pos : null} />
    </>
  );
}
