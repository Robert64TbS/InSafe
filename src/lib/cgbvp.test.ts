import { describe, expect, it } from 'vitest';
import {
  ciudadDeDireccion,
  convertirCompania,
  departamentoDeComandancia,
  estacionesDeOverpass,
  indexarEstaciones,
  nombreCompania,
  numeroCompania,
  type CompaniaCgbvp,
  type EstacionOsm
} from './cgbvp';

describe('numeroCompania', () => {
  it('lee el número con las formas que usan la API y OpenStreetMap', () => {
    expect(numeroCompania('Roma Nº2')).toBe(2);
    expect(numeroCompania('Compañía de Bomberos Bagua Nº 97')).toBe(97);
    expect(numeroCompania('Compañia de Bomberos N° 222')).toBe(222);
    expect(numeroCompania('Compañia de Bomberos "Gran Almirante Miguel Grau" Nro. 76')).toBe(76);
    expect(numeroCompania('N 15 Carmen de la Legua')).toBe(15);
    expect(numeroCompania('Compañía de Bomberos de Asia B-221')).toBe(221);
    expect(numeroCompania('Compañía de Bomberos B181 - Caraz')).toBe(181);
  });

  it('no toma un número suelto ni letras de una palabra', () => {
    expect(numeroCompania('Compañía de Bomberos, SALVADORA REQUENA 196')).toBeNull();
    expect(numeroCompania('Estacion de Bomberos Nauta')).toBeNull();
    expect(numeroCompania('Nuevo Milenio')).toBeNull();
  });
});

describe('departamentoDeComandancia', () => {
  it('quita el ordinal y la zona, y devuelve el nombre con tildes', () => {
    expect(departamentoDeComandancia('I Comandancia Departamental - Piura')).toBe('Piura');
    expect(departamentoDeComandancia('XXIV Comandancia Departamental Lima Sur')).toBe('Lima');
    expect(departamentoDeComandancia('X Comandancia Departamental Junin Centro')).toBe('Junín');
    expect(departamentoDeComandancia('XIII Comandancia Departamental Ancash')).toBe('Áncash');
    expect(departamentoDeComandancia('XVII  Comandancia Departamental San Martín')).toBe('San Martín');
    expect(departamentoDeComandancia('Comandancia Departamental Atlántida')).toBeNull();
  });
});

describe('nombreCompania y ciudadDeDireccion', () => {
  it('arma el nombre con el número al final, sin repetirlo', () => {
    expect(nombreCompania('Roma Nº2', 2)).toBe('Compañía de Bomberos Roma N.° 2');
    expect(nombreCompania('Tnte José Trabuco Nº Nº180', 180)).toBe('Compañía de Bomberos Tnte José Trabuco N.° 180');
    expect(nombreCompania('EL TAMBO  Nº198', 198)).toBe('Compañía de Bomberos EL TAMBO N.° 198');
  });

  it('toma el distrito del final de la dirección solo si parece un lugar', () => {
    expect(ciudadDeDireccion('Jr. Junin No. 560 - Cercado de Lima')).toBe('Cercado de Lima');
    expect(ciudadDeDireccion('Av. Santa Ana Nro. 940, Puerta 4 Mercado de Productores - Ate')).toBe('Ate');
    expect(ciudadDeDireccion('Prolongacio Mariategui N°433 064 El Tambo')).toBe('');
    expect(ciudadDeDireccion('Carretera Contamana - Aguas Calientes Km 0')).toBe('');
  });
});

const LIMA = { lat: -12.0464, lon: -77.0428 };
const estacion = (nombre: string, dLat = 0, ref = 'node/1'): EstacionOsm => ({ lat: LIMA.lat + dLat, lon: LIMA.lon, ref, nombre });
const compania = (cambios: Partial<CompaniaCgbvp> = {}): CompaniaCgbvp => ({
  codidenest: '300200',
  nombre: 'Roma Nº2',
  direccion: 'Jr. Junin No. 560 - Cercado de Lima',
  telefonos: '338-7155',
  comandancia: 'IV Comandancia Departamental Lima',
  ...cambios
});

describe('estacionesDeOverpass', () => {
  it('usa lat/lon de los nodos y el centro de las vías', () => {
    const e = estacionesDeOverpass([
      { type: 'node', id: 1, lat: -12, lon: -77, tags: { name: 'A Nº 1' } },
      { type: 'way', id: 2, center: { lat: -13, lon: -76 }, tags: { name: 'B Nº 2' } },
      { type: 'way', id: 3, tags: {} }
    ]);
    expect(e).toEqual([
      { lat: -12, lon: -77, ref: 'node/1', nombre: 'A Nº 1' },
      { lat: -13, lon: -76, ref: 'way/2', nombre: 'B Nº 2' }
    ]);
  });
});

describe('convertirCompania', () => {
  it('une por número y arma el lugar con los datos de la API', () => {
    const indice = indexarEstaciones([estacion('Compañía de Bomberos Roma Nº 2')]);
    expect(convertirCompania(compania(), indice)).toEqual({
      lugar: {
        id: 'lima-b2',
        type: 'bomberos',
        name: 'Compañía de Bomberos Roma N.° 2',
        open24: false,
        dept: 'Lima',
        city: 'Cercado de Lima',
        address: 'Jr. Junin No. 560 - Cercado de Lima',
        phone: '(01) 338-7155',
        lat: LIMA.lat,
        lon: LIMA.lon,
        verified: '',
        fuente: 'cgbvp'
      }
    });
  });

  it('corrige el departamento de las compañías que su comandancia atiende en otro', () => {
    const indice = indexarEstaciones([estacion('Compañía de Bomberos Oxapampa Nº 47')]);
    const r = convertirCompania(compania({ nombre: 'Oxapampa Nº47', comandancia: 'XV Comandancia Departamental Junin Oriente', telefonos: '' }), indice);
    expect('lugar' in r && r.lugar.dept).toBe('Pasco');
    expect('lugar' in r && r.lugar.id).toBe('pasco-b47');
  });

  it('no publica sin coordenadas o con dos estaciones lejanas con el mismo número', () => {
    expect(convertirCompania(compania(), indexarEstaciones([]))).toEqual({ falta: 'sin-ubicacion-osm' });
    const lejanas = indexarEstaciones([estacion('Nº 2', 0, 'node/1'), estacion('Nº 2', 0.1, 'node/2')]);
    expect(convertirCompania(compania(), lejanas)).toEqual({ falta: 'ubicacion-ambigua' });
    const juntas = indexarEstaciones([estacion('Nº 2', 0, 'node/1'), estacion('Nº 2', 0.001, 'way/2')]);
    expect('lugar' in convertirCompania(compania(), juntas)).toBe(true);
  });

  it('con dos estaciones lejanas, se queda con la única que comparte el nombre', () => {
    const indice = indexarEstaciones([estacion('N 15 Carmen de la Legua', 0, 'way/1'), estacion('Compañía de Bomberos Callao Nº 15', 0.05, 'way/2')]);
    const r = convertirCompania(compania({ nombre: 'Callao Nº15', comandancia: 'V Comandancia Departamental Callao' }), indice);
    expect('lugar' in r && r.lugar.lat).toBeCloseTo(LIMA.lat + 0.05, 6);
  });

  it('informa las compañías sin número o con una comandancia desconocida', () => {
    const indice = indexarEstaciones([estacion('Nº 2')]);
    expect(convertirCompania(compania({ nombre: 'Roma' }), indice)).toEqual({ falta: 'sin-numero' });
    expect(convertirCompania(compania({ comandancia: 'Comandancia Atlántida' }), indice)).toEqual({ falta: 'departamento-desconocido' });
  });
});
