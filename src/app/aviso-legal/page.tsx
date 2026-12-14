import type { Metadata } from 'next';
import Link from 'next/link';
import { H, LegalPage, P } from '@/components/LegalPage';
import { REPORTES_ACTIVO } from '@/data/content';

export const metadata: Metadata = {
  title: 'Aviso legal',
  description: 'Condiciones de uso e información legal de InSafe.',
  robots: { index: false }
};

export default function AvisoLegalPage() {
  return (
    <LegalPage title="Aviso legal" crumb="Aviso legal" otherHref="/privacidad" otherLabel="Ver Política de privacidad">
      <div className="aviso-legal-destacado">
        InSafe no presta servicios de salud ni de emergencia. Si tu vida o la de otra persona está en riesgo, llama directamente al 106 (SAMU), 116 (Bomberos) o 105 (Policía).
      </div>
      <H>1. Quién está detrás</H>
      <P>
        InSafe es un proyecto social desarrollado por{' '}
        <a href="https://inscode.pe" target="_blank" rel="noopener noreferrer">
          InsCode<span className="sr-only"> (se abre en otra pestaña)</span>
        </a>
        . InsCode todavía no está constituida como empresa; mientras tanto, la persona responsable del sitio es [nombre completo de la persona responsable]. Contacto: [correo de contacto].
      </P>
      <H>2. Naturaleza del servicio</H>
      <P>
        InSafe es un directorio informativo, gratuito y sin fines de lucro. No está afiliado al MINSA, SUSALUD, la Policía Nacional, el Cuerpo General de Bomberos ni a ninguna de las instituciones listadas, y no tiene relación contractual con ellas.
      </P>
      <H>3. Exactitud de la información</H>
      <P>
        Los datos provienen de registros públicos: RENIPRESS (SUSALUD), el MININTER y el Cuerpo General de Bomberos, con ubicaciones y teléfonos de OpenStreetMap. Todavía no los verificamos uno por uno, así que teléfonos, direcciones, horarios y servicios pueden estar desactualizados. Llama antes de ir{REPORTES_ACTIVO ? ' y, si encuentras un error, avísanos desde la ficha del lugar' : ''}. El detalle de cada fuente está en <Link href="/sobre-los-datos">Sobre los datos</Link>.
      </P>
      <H>4. Limitación de responsabilidad</H>
      <P>
        No somos responsables de la atención que brinden las instituciones listadas, ni de los daños derivados de información desactualizada o de interrupciones del sitio.
      </P>
      <H>5. Guías de primeros auxilios</H>
      <P>
        Las guías para personas y mascotas son referenciales y todavía no las ha validado un profesional. No sustituyen una capacitación formal ni la atención de un profesional de la salud o de un médico veterinario.
      </P>
      <H>6. Enlaces a terceros</H>
      <P>El sitio enlaza a servicios externos de mapas y rutas. Su uso se rige por las condiciones de cada proveedor.</P>
      <H>7. Propiedad intelectual</H>
      <P>
        El diseño, los textos y la marca InSafe pertenecen a InsCode. Los datos de terceros se usan según sus licencias: los de OpenStreetMap, bajo la licencia ODbL, con la atribución que aparece en el pie de página. Los nombres y logotipos de las instituciones pertenecen a sus respectivos dueños.
      </P>
      <H>8. Ley aplicable</H>
      <P last>Este aviso se rige por las leyes de la República del Perú. Cualquier controversia se someterá a los jueces y tribunales de [ciudad].</P>
    </LegalPage>
  );
}
