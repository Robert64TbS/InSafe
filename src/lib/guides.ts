import { GUIDES, PET_GUIDES } from "@/data/content";

export interface Guide {
  slug: string;
  title: string;
  sub: string;
  steps: string[];
  call: string;
  dont: string[];
  cat: "personas" | "mascotas";
  catLabel: string;
  href: string;
}

export const ALL_GUIDES: Guide[] = [
  ...GUIDES.map((g) => [...g, "personas"] as const),
  ...PET_GUIDES.map((g) => [...g, "mascotas"] as const),
].map(([slug, title, sub, steps, call, dont, cat]) => ({
  slug,
  title,
  sub,
  steps,
  call,
  dont,
  cat,
  catLabel: cat === "personas" ? "Personas" : "Mascotas",
  href: "/primeros-auxilios/" + slug,
}));
