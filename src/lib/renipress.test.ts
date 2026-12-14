import { describe, expect, it } from 'vitest';
import { convertirFila, enTitulo, es24Horas, marcarUbicacionesRepetidas, tipoPorCategoria, tipoRenipress, type FilaRenipress } from './renipress';
import type { Place } from './types';

const fila = (cambios: Partial<FilaRenipress> = {}): FilaRenipress => ({
  INSTITUCION: 'GOBIERNO REGIONAL',
  COD_IPRESS: '00002806',
  NOMBRE: 'HOSPITAL HIPOLITO UNANUE DE TACNA',
  CLASIFICACION: 'HOSPITALES O CLINICAS DE ATENCION GENERAL',
  TIPO_ESTABLECIMIENTO: 'ESTABLECIMIENTO DE SALUD CON INTERNAMIENTO',
  CATEGORIA: 'II-2',
  DEPARTAMENTO: 'TACNA',
  DISTRITO: 'TACNA',
  DIRECCION: 'CALLE FEDERICO BARRETO S/N',
  TELEFONO: '052-583730',
  HORARIO: '24 HORAS',
  ESTADO: 'ACTIVO',
  NORTE: '-18.0066',
  ESTE: '-70.2463',
  ...cambios
});

describe('tipoRenipress', () => {
  const tipo = (CLASIFICACION: string, INSTITUCION: string, otros: Partial<FilaRenipress> = {}) =>
    tipoRenipress(fila({ CLASIFICACION, INSTITUCION, ...otros }));

  it('separa hospitales públicos de clínicas privadas', () => {
    expect(tipo('HOSPITALES O CLINICAS DE ATENCION GENERAL', 'ESSALUD')).toBe('hospital');
    expect(tipo('HOSPITALES O CLINICAS DE ATENCION ESPECIALIZADA', 'PRIVADO')).toBe('clinica');
  });

  it('lleva los centros de salud a policlínico y los que tienen camas a hospital', () => {
    expect(tipo('CENTROS DE SALUD O CENTROS MEDICOS', 'MINSA')).toBe('policlinico');
    expect(tipo('CENTROS DE SALUD CON CAMAS DE INTERNAMIENTO', 'GOBIERNO REGIONAL')).toBe('hospital');
    expect(tipo('PUESTOS DE SALUD O POSTAS DE SALUD', 'GOBIERNO REGIONAL')).toBe('posta');
  });

  it('reconoce los servicios de ambulancia', () => {
    expect(tipo('SERVICIO DE TRASLADO DE PACIENTES', 'PRIVADO', { CATEGORIA: '0' })).toBe('ambulancia');
    expect(tipo('ATENCION DOMICILIARIA,ATENCION PRE HOSPITALARIA', 'GOBIERNO REGIONAL', { CATEGORIA: '0' })).toBe('ambulancia');
  });

  it('con varias clasificaciones elige la de mayor nivel y descarta lo que no es para emergencias', () => {
    expect(tipo('PUESTOS DE SALUD O POSTAS DE SALUD,POLICLINICOS', 'PRIVADO')).toBe('policlinico');
    expect(tipo('POLICLINICOS,SERVICIO DE TRASLADO DE PACIENTES', 'PRIVADO')).toBe('policlinico');
    expect(tipo('CONSULTORIOS MEDICOS Y DE OTROS PROFESIONALES DE LA SALUD', 'PRIVADO', { CATEGORIA: 'I-2' })).toBeNull();
    expect(tipo('CENTRO ODONTOLOGICO', 'PRIVADO', { CATEGORIA: 'I-3' })).toBeNull();
  });

  it('con la clasificación vacía usa la categoría del MINSA', () => {
    const sinInternar = { TIPO_ESTABLECIMIENTO: 'ESTABLECIMIENTO DE SALUD SIN INTERNAMIENTO' };
    expect(tipo('', 'PRIVADO', { ...sinInternar, CATEGORIA: 'I-3', NOMBRE: 'POLICLINICO MUNICIPAL DE LINCE' })).toBe('policlinico');
    expect(tipo('', 'ESSALUD', { ...sinInternar, CATEGORIA: 'I-2', NOMBRE: 'POSTA MEDICA DE ANDAYCHAGUA' })).toBe('posta');
    expect(tipo('', 'GOBIERNO REGIONAL', { CATEGORIA: 'I-4', NOMBRE: 'CENTRO DE SALUD HUANCASANCOS' })).toBe('hospital');
  });

  it('con la clasificación vacía no rescata consultorios, dentistas, servicios de apoyo ni sin categoría', () => {
    const sinInternar = { TIPO_ESTABLECIMIENTO: 'ESTABLECIMIENTO DE SALUD SIN INTERNAMIENTO' };
    expect(tipo('', 'PRIVADO', { ...sinInternar, CATEGORIA: 'I-2', NOMBRE: 'CONSULTORIO MEDICO IMEBELLE' })).toBeNull();
    expect(tipo('', 'PRIVADO', { ...sinInternar, CATEGORIA: 'I-1', NOMBRE: 'NOVODENT CUSCO' })).toBeNull();
    expect(tipo('', 'PRIVADO', { TIPO_ESTABLECIMIENTO: 'SERVICIO MÉDICO DE APOYO', CATEGORIA: 'I-3', NOMBRE: 'DIAGNOSTIC LAB' })).toBeNull();
    expect(tipo('', 'GOBIERNO REGIONAL', { ...sinInternar, CATEGORIA: '0', NOMBRE: 'SANTA ROSA' })).toBeNull();
  });

  it('rescata los centros médicos especializados solo si son de nivel II o III', () => {
    expect(tipo('CENTROS MEDICOS ESPECIALIZADOS', 'GOBIERNO REGIONAL', { CATEGORIA: 'II-E' })).toBe('hospital');
    expect(tipo('CENTROS MEDICOS ESPECIALIZADOS', 'PRIVADO', { CATEGORIA: 'II-E' })).toBe('clinica');
    expect(tipo('CENTROS MEDICOS ESPECIALIZADOS', 'PRIVADO', { CATEGORIA: 'I-3' })).toBeNull();
  });
});

describe('tipoPorCategoria', () => {
  it('sigue la norma técnica de categorías del MINSA', () => {
    expect(['I-1', 'I-2', 'I-3', 'I-4', 'II-1', 'II-2', 'II-E', 'III-1', 'III-2', 'III-E', '0', ''].map(tipoPorCategoria)).toEqual([
      'posta', 'posta', 'policlinico', 'hospital',
      'hospital-o-clinica', 'hospital-o-clinica', 'hospital-o-clinica', 'hospital-o-clinica', 'hospital-o-clinica', 'hospital-o-clinica',
      null, null
    ]);
  });
});

describe('es24Horas', () => {
  it('reconoce las formas de decir 24 horas', () => {
    for (const h of ['24 HORAS', '24HRS', '24  HORAS', '24:00 HORAS', 'LAS 24 HORAS', '24', '00:00 - 24:00', '0:00-24:00', 'LUNES A DOMINGO 24 HORAS ATENCIÓN DE EMERGENCIAS']) {
      expect(es24Horas(h)).toBe(true);
    }
  });

  it('no deduce 24 horas de otros horarios', () => {
    for (const h of ['', '8:00 - 20:00', '06:00 - 24:00', '12 HORAS', '08:00-13:00']) {
      expect(es24Horas(h)).toBe(false);
    }
  });
});

describe('enTitulo', () => {
  it('pasa a tipo título con conectores en minúscula', () => {
    expect(enTitulo('HOSPITAL HIPOLITO UNANUE DE TACNA')).toBe('Hospital Hipólito Unanue de Tacna');
    expect(enTitulo('  AV.  INDEPENDENCIA S/N ')).toBe('Av. Independencia S/N');
  });

  it('respeta siglas, números romanos y abreviaturas con puntos', () => {
    expect(enTitulo('HOSPITAL II ESSALUD HUARAZ')).toBe('Hospital II EsSalud Huaraz');
    expect(enTitulo('P.S. CAMBRUNE')).toBe('P.S. Cambrune');
    expect(enTitulo('JR. ATAHUALPA Nº 685 - ILAVE')).toBe('Jr. Atahualpa Nº 685 - Ilave');
  });

  it('pone las tildes que la fuente omite', () => {
    expect(enTitulo('INSTITUTO NACIONAL DE CIENCIAS NEUROLOGICAS')).toBe('Instituto Nacional de Ciencias Neurológicas');
    expect(enTitulo('HOSPITAL NACIONAL DOCENTE MADRE NIÑO SAN BARTOLOME')).toBe('Hospital Nacional Docente Madre Niño San Bartolomé');
    expect(enTitulo('POLICLINICO SAN JOSE')).toBe('Policlínico San José');
  });

  it('pone mayúscula tras comillas y guiones, y reconoce siglas pegadas a un signo', () => {
    expect(enTitulo('HOSPITAL PNP "AUGUSTO B. LEGUIA"')).toBe('Hospital PNP "Augusto B. Leguía"');
    expect(enTitulo('INCOR –ESSALUD')).toBe('Incor –EsSalud');
    expect(enTitulo('CENTRO DE ATENCION (SAMU)')).toBe('Centro de Atención (SAMU)');
  });
});

describe('tipoRenipress: lugares que no atienden emergencias', () => {
  it('descarta medicina legal, centros de imágenes y laboratorios aunque se clasifiquen como hospital', () => {
    const instituto = { CLASIFICACION: 'INSTITUTOS DE SALUD ESPECIALIZADOS', INSTITUCION: 'MINISTERIO PUBLICO' };
    expect(tipoRenipress(fila({ ...instituto, NOMBRE: 'INSTITUTO DE MEDICINA LEGAL Y CIENCIAS FORENSES "LEONIDAS AVENDAÑO URETA"' }))).toBeNull();
    expect(tipoRenipress(fila({ ...instituto, NOMBRE: 'INSTITUTO DE IMAGENES MEDICAS', INSTITUCION: 'PRIVADO' }))).toBeNull();
    expect(tipoRenipress(fila({ ...instituto, NOMBRE: 'INSTITUTO NACIONAL DE SALUD DEL NIÑO' }))).toBe('hospital');
  });
});

describe('convertirFila', () => {
  it('convierte una fila activa con todos sus datos', () => {
    expect(convertirFila(fila())).toEqual({
      lugar: {
        id: 'tacna-00002806',
        type: 'hospital',
        name: 'Hospital Hipólito Unanue de Tacna',
        open24: true,
        dept: 'Tacna',
        city: 'Tacna',
        address: 'Calle Federico Barreto S/N',
        phone: '(052) 583-730',
        lat: -18.0066,
        lon: -70.2463,
        verified: '',
        fuente: 'renipress'
      }
    });
  });

  it('usa el nombre del departamento con tildes', () => {
    const r = convertirFila(fila({ DEPARTAMENTO: 'SAN MARTIN', TELEFONO: '' }));
    expect('lugar' in r && r.lugar.dept).toBe('San Martín');
    expect('lugar' in r && r.lugar.id).toBe('san-martin-00002806');
  });

  it('marca las sanidades y el INPE como de atención a su personal', () => {
    const r = convertirFila(fila({ INSTITUCION: 'SANIDAD DE LA POLICIA NACIONAL DEL PERU' }));
    expect('lugar' in r && r.lugar.soloPersonal).toBe(true);
    const otro = convertirFila(fila());
    expect('lugar' in otro && 'soloPersonal' in otro.lugar).toBe(false);
  });

  it('descarta lo que no sirve y dice por qué', () => {
    expect(convertirFila(fila({ ESTADO: 'CIERRE TEMPORAL DE OFICIO' }))).toEqual({ descarte: 'no-activo' });
    expect(convertirFila(fila({ CLASIFICACION: 'CENTRO ODONTOLOGICO' }))).toEqual({ descarte: 'fuera-de-alcance' });
    expect(convertirFila(fila({ NORTE: '' }))).toEqual({ descarte: 'sin-coordenadas' });
    expect(convertirFila(fila({ NORTE: '-70.2', ESTE: '-18.0' }))).toEqual({ descarte: 'sin-coordenadas' });
    expect(convertirFila(fila({ DEPARTAMENTO: 'ATLANTIDA' }))).toEqual({ descarte: 'departamento-desconocido' });
  });
});

describe('marcarUbicacionesRepetidas', () => {
  const p = (id: string, lat: number, lon: number) => ({ id, lat, lon }) as Place;

  it('marca solo los puntos que se repiten tres veces o más', () => {
    const lugares = [p('a', -13.53195, -71.96746), p('b', -13.53195, -71.96746), p('c', -13.531951, -71.967461), p('d', -12, -77), p('e', -12, -77)];
    const marcados = marcarUbicacionesRepetidas(lugares);
    expect(marcados.map((x) => x.id)).toEqual(['a', 'b', 'c']);
    expect(lugares.filter((x) => x.ubicacionAproximada).length).toBe(3);
  });
});
