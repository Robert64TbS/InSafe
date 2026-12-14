import type { Metadata } from "next";
import { H, LegalPage, P } from "@/components/LegalPage";
import { REGISTRO_ACTIVO, REPORTES_ACTIVO } from "@/data/content";

// Qué formularios reciben datos: el reporte de datos incorrectos y el registro de instituciones
// se activan por separado (ver .env.example), y la política solo describe los que están activos.
const HAY_FORMULARIOS = REGISTRO_ACTIVO || REPORTES_ACTIVO;

const PARA_QUE = REGISTRO_ACTIVO && REPORTES_ACTIVO
  ? "Para corregir los datos del directorio, verificar y publicar las instituciones que nos envíen, y responderte sobre tu reporte o solicitud. "
  : REGISTRO_ACTIVO
    ? "Para verificar y publicar las instituciones que nos envíen, y responderte sobre tu solicitud. "
    : REPORTES_ACTIVO
      ? "Para corregir los datos del directorio y avisarte cuando lo hagamos, si nos dejaste tu correo. "
      : "Por ahora no recibimos datos personales por formularios. ";

const CUANTO_TIEMPO = REGISTRO_ACTIVO && REPORTES_ACTIVO
  ? "Los reportes se conservan hasta resolverlos y [plazo] meses después. Los datos de contacto de una solicitud de registro se conservan mientras la ficha esté publicada o hasta que pidas su eliminación; las solicitudes no aprobadas se eliminan a los [plazo] meses."
  : REGISTRO_ACTIVO
    ? "Los datos de contacto de una solicitud de registro se conservan mientras la ficha esté publicada o hasta que pidas su eliminación; las solicitudes no aprobadas se eliminan a los [plazo] meses."
    : REPORTES_ACTIVO
      ? "Los reportes se conservan hasta resolverlos y [plazo] meses después, o hasta que pidas su eliminación."
      : "No guardamos datos de formularios: por ahora no recibimos ninguno.";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description:
    "Cómo InSafe trata tus datos personales conforme a la Ley N.° 29733.",
  robots: { index: false },
};

export default function PrivacidadPage() {
  // Sin el registro de instituciones no hay datos de contacto que tratar: esa parte solo sale si está activo.
  return (
    <LegalPage
      title="Política de privacidad"
      crumb="Política de privacidad"
      otherHref="/aviso-legal"
      otherLabel="Ver Aviso legal"
    >
      <H>1. Quiénes somos</H>
      <P>
        InSafe es un proyecto social y gratuito desarrollado por{" "}
        <a href="https://inscode.pe" target="_blank" rel="noopener noreferrer">
          InsCode<span className="sr-only"> (se abre en otra pestaña)</span>
        </a>
        . InsCode todavía no está constituida como empresa; mientras tanto, la
        persona responsable del tratamiento de tus datos es [nombre completo de
        la persona responsable]. Para cualquier consulta sobre tus datos
        escríbenos a [correo de contacto].
      </P>
      <H>2. Qué datos tratamos</H>
      <P>
        <strong>Ubicación.</strong> Si nos das permiso, el navegador le indica
        a la página tu ubicación aproximada. Se usa solo en tu dispositivo para
        ordenar los lugares por distancia: no se envía a nuestros servidores ni
        se guarda.
      </P>
      <P>
        <strong>Preferencia de tema.</strong> Si eliges tema claro u oscuro, lo
        guardamos en el almacenamiento de tu propio navegador para recordarlo.
        No sale de tu dispositivo.
      </P>
      <P>
        <strong>Distrito elegido a mano.</strong> Si eliges tu distrito en vez
        de compartir tu ubicación, guardamos ese distrito en tu navegador para
        mostrarte lo más cercano en tu próxima visita. Puedes olvidarlo desde
        «Cerca de ti». No sale de tu dispositivo.
      </P>
      <P>
        <strong>Copias para usar sin conexión.</strong> El navegador guarda en
        tu dispositivo copias de las páginas y listas de lugares que ya viste,
        para que funcionen con mala señal. No se envían a ningún lado.
      </P>
      {REPORTES_ACTIVO && (
        <P>
          <strong>Reportes de datos incorrectos.</strong> Si nos avisas de un
          dato equivocado, recibimos el problema que señalas, el dato correcto
          y, si quieres dejarlo, tu correo para avisarte cuando lo corrijamos.
        </P>
      )}
      {REGISTRO_ACTIVO && (
        <P>
          <strong>Registro de instituciones.</strong> Nombre, cargo, correo y
          celular de la persona de contacto, y los datos de la institución que
          se solicita publicar.
        </P>
      )}
      <P>
        {HAY_FORMULARIOS
          ? "En esta versión de prueba los formularios todavía no envían datos. "
          : "Por ahora el sitio no tiene formularios activos. "}
        No usamos cookies, herramientas de analítica ni publicidad.
      </P>
      <H>3. Para qué los usamos</H>
      <P>
        {PARA_QUE}
        No usamos tus datos con otros fines.
      </P>
      <H>4. Base legal</H>
      <P>
        Tratamos los datos conforme a la Ley N.° 29733, Ley de Protección de
        Datos Personales, y su reglamento. Al enviar un formulario nos das tu
        consentimiento para tratar los datos indicados con las finalidades
        descritas.
      </P>
      <H>5. Con quién los compartimos</H>
      <P>
        No vendemos ni cedemos tus datos. El sitio usa un proveedor de
        alojamiento web y un proveedor de mapas: al mirar el mapa, ese
        proveedor recibe la zona que estás viendo, como cualquier sitio que
        visitas. Al tocar «Cómo llegar» se abre tu app de mapas con la
        ubicación del lugar, no la tuya, y se aplican las políticas de ese
        servicio.
      </P>
      <H>6. Cuánto tiempo los conservamos</H>
      <P>
        {CUANTO_TIEMPO}
      </P>
      <H>7. Tus derechos</H>
      <P>
        Puedes ejercer tus derechos de acceso, rectificación, cancelación y
        oposición escribiendo a [correo de contacto]. Si consideras que no
        fueron atendidos, puedes presentar un reclamo ante la Autoridad Nacional
        de Protección de Datos Personales del Ministerio de Justicia y Derechos
        Humanos.
      </P>
      <H>8. Cambios</H>
      <P last>
        Si modificamos esta política, publicaremos la nueva versión en esta
        página con su fecha de actualización.
      </P>
    </LegalPage>
  );
}
