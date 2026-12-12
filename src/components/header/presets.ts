import type { FontPresetId, PaletteId } from "@/store/atoms";

export const PALETTES: { id: PaletteId; name: string; subtitle: string; swatch: [string, string, string] }[] = [
  { id: "soga", name: "Soga & Nila", subtitle: "Batik hangat & tinta indigo", swatch: ["#F4EFE6", "#9E3A24", "#1F4F5A"] },
  { id: "candi", name: "Candi & Lumut", subtitle: "Batu vulkanik & hijau purba", swatch: ["#F2F1EC", "#4A6444", "#B27A2B"] },
  { id: "tinta", name: "Tinta & Kertas", subtitle: "Arsip monokrom & merah segel", swatch: ["#F7F6F2", "#1B1B1B", "#A63232"] },
  { id: "rempah", name: "Rempah & Kunyit", subtitle: "Cengkeh tua & kunyit lembut", swatch: ["#F8F2E4", "#8C3B2B", "#C68B2C"] },
];

export const FONTS: { id: FontPresetId; name: string; sample: string }[] = [
  { id: "editorial", name: "Almanak Klasik", sample: "Fraunces + Plus Jakarta" },
  { id: "sastra", name: "Sastra Nusantara", sample: "Newsreader + Jakarta" },
  { id: "geometris", name: "Modern Tegas", sample: "Syne + Bricolage" },
  { id: "naskah", name: "Naskah Puitis", sample: "Cormorant + Jakarta" },
];
