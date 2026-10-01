export type PlaceType =
  | 'hospital'
  | 'clinica'
  | 'policlinico'
  | 'posta'
  | 'bomberos'
  | 'comisaria'
  | 'farmacia'
  | 'veterinaria';

export interface LatLon {
  lat: number;
  lon: number;
}

export interface Place extends LatLon {
  id: string;
  type: PlaceType;
  name: string;
  open24: boolean;
  dept: string;
  city: string;
  address: string;
  phone: string;
  verified: string;
}

export interface NearPlace extends Place {
  d: number;
}
