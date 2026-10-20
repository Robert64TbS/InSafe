import { describe, expect, it } from 'vitest';
import { convertirFila, enTitulo, es24Horas, marcarUbicacionesRepetidas, tipoRenipress, type FilaRenipress } from './renipress';
import type { Place } from './types';

const fila = (cambios: Partial<FilaRenipress> = {}): FilaRenipress => ({
  INSTITUCION: 'GOBIERNO REGIONAL',
  COD_IPRESS: '00002806',
  NOMBRE: 'HOSPITAL HIPOLITO UNANUE DE TACNA',
  CLASIFICACION: 'HOSPITALES O CLINICAS DE ATENCION GENERAL',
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
  it('separa hospitales públicos de clínicas privadas', () => {
    expect(tipoRenipress('HOSPITALES O CLINICAS DE ATENCION GENERAL', 'ESSALUD')).toBe('hospital');
    expect(tipoRenipress('HOSPITALES O CLINICAS DE ATENCION ESPECIALIZADA', 'PRIVADO')).toBe('clinica');
  });

  it('lleva los centros de salud a policlínico y los que tienen camas a hospital', () => {
    expect(tipoRenipress('CENTROS DE SALUD O CENTROS MEDICOS', 'MINSA')).toBe('policlinico');
    expect(tipoRenipress('CENTROS DE SALUD CON CAMAS DE INTERNAMIENTO', 'GOBIERNO REGIONAL')).toBe('hospital');
    expect(tipoRenipress('PUESTOS DE SALUD O POSTAS DE SALUD', 'GOBIERNO REGIONAL')).toBe('posta');
  });

  it('con varias clasificaciones elige la de mayor nivel y descarta las que no atienden pacientes', () => {
    expect(tipoRenipress('PUESTOS DE SALUD O POSTAS DE SALUD,POLICLINICOS', 'PRIVADO')).toBe('policlinico');
    expect(tipoRenipress('CONSULTORIOS MEDICOS Y DE OTROS PROFESIONALES DE LA SALUD', 'PRIVADO')).toBeNull();
    expect(tipoRenipress('SERVICIO DE TRASLADO DE PACIENTES,ATENCION PRE HOSPITALARIA', 'PRIVADO')).toBeNull();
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
    expect(enTitulo('HOSPITAL HIPOLITO UNANUE DE TACNA')).toBe('Hospital Hipolito Unanue de Tacna');
    expect(enTitulo('  AV.  INDEPENDENCIA S/N ')).toBe('Av. Independencia S/N');
  });

  it('respeta siglas, números romanos y abreviaturas con puntos', () => {
    expect(enTitulo('HOSPITAL II ESSALUD HUARAZ')).toBe('Hospital II EsSalud Huaraz');
    expect(enTitulo('P.S. CAMBRUNE')).toBe('P.S. Cambrune');
    expect(enTitulo('JR. ATAHUALPA Nº 685 - ILAVE')).toBe('Jr. Atahualpa Nº 685 - Ilave');
  });
});

describe('convertirFila', () => {
  it('convierte una fila activa con todos sus datos', () => {
    expect(convertirFila(fila())).toEqual({
      lugar: {
        id: 'tacna-00002806',
        type: 'hospital',
        name: 'Hospital Hipolito Unanue de Tacna',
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
    expect(convertirFila(fila({ CLASIFICACION: 'CENTRO ODONTOLOGICO' }))).toEqual({ descarte: 'no-atiende-pacientes' });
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
