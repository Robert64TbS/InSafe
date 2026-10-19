import { DEPTS } from "@/data/content";
import { idLugar } from "./ids";
import type { Place, PlaceType } from "./types";

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Directorio de EJEMPLO: instituciones inventadas alrededor de cada capital, con semilla fija
 * para que siempre salgan las mismas. Solo lo usa scripts/generar-datos-ejemplo.ts; la app lee
 * los JSON publicados en /datos. Los datos reales los generará el pipeline de la Fase 2.
 */
export function generarDirectorioEjemplo(): Place[] {
  const r = rng(42);
  const pick = <T>(a: T[]): T => a[Math.floor(r() * a.length)];
  const saints = [
    "Santa Rosa",
    "San José",
    "San Juan Bautista",
    "Virgen del Carmen",
    "Santa María",
    "San Martín de Porres",
    "La Esperanza",
    "Santa Ana",
  ];
  const barrios = [
    "Los Pinos",
    "El Porvenir",
    "Villa María",
    "San Pedro",
    "Las Flores",
    "Santa Elena",
    "Nueva Esperanza",
    "Buenos Aires",
  ];
  const calles = [
    "Av. Grau",
    "Jr. Bolívar",
    "Av. Los Incas",
    "Calle Real",
    "Av. Mariscal Castilla",
    "Jr. Lima",
    "Av. Sánchez Cerro",
    "Jr. Unión",
    "Av. Huáscar",
  ];
  const out: Place[] = [];
  DEPTS.forEach(([dept, city, lat, lon, code]) => {
    const plan: [PlaceType, string, boolean][] = [
      ["hospital", `Hospital Regional de ${city}`, true],
      ["hospital", `Hospital de Apoyo ${pick(saints)}`, true],
      ["clinica", `Clínica ${pick(saints)}`, true],
      ["clinica", `Clínica ${pick(barrios)}`, false],
      [
        "policlinico",
        `Policlínico ${pick(["Municipal", "Central", "del Norte", "del Sur"])} de ${city}`,
        false,
      ],
      ["posta", `Puesto de Salud ${pick(barrios)}`, false],
      ["posta", `Centro de Salud ${pick(barrios)}`, false],
      [
        "bomberos",
        `Compañía de Bomberos N.° ${10 + Math.floor(r() * 180)}`,
        true,
      ],
      ["comisaria", `Comisaría ${pick(barrios)}`, true],
      ["farmacia", `Botica ${pick(saints)}`, r() > 0.5],
      [
        "veterinaria",
        `Veterinaria ${pick(["Huellitas", "Patitas", "San Roque", "Amigo Fiel", "Cuatro Patas"])}`,
        r() > 0.6,
      ],
    ];
    plan.forEach(([type, name, open24]) => {
      const n = () => Math.floor(100 + r() * 900);
      out.push({
        id: idLugar(dept, out.length),
        type,
        name,
        open24,
        dept,
        city,
        lat: lat + (r() - 0.5) * 0.06,
        lon: lon + (r() - 0.5) * 0.06,
        address: `${pick(calles)} ${Math.floor(100 + r() * 1900)}, ${city}`,
        phone:
          code === "01"
            ? `(01) ${n()}-${Math.floor(1000 + r() * 9000)}`
            : `(${code}) ${n()} ${n()}`,
        verified: "",
        fuente: "ejemplo",
      });
    });
  });
  return out;
}

