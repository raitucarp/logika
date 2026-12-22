import { filter, flatMap, has, includes, keys, map } from "lodash-es";

/**
 * How the variants of one family may be scattered over a surface, so no tile repeats in a visible grid:
 * - turn: each patch picks a variant, a random shift and a random turn (earth, stone, sand: no direction of its own);
 * - shift: a variant and a random shift, but no turn, so the grain keeps its direction (wood, thatch, bark);
 * - none: one variant per object, because the material has a grid (bricks, tiles, weaving) a shift would break.
 */
export type Scatter = "turn" | "shift" | "none";

export interface TextureFamily {
  /** The numbers of its painted textures in public/images/tekstur/, `<family>-<number>.webp`; gaps were weak. */
  readonly variants: readonly number[];
  /** How many metres of the world one copy of the texture covers. */
  readonly metresPerTile: number;
  readonly scatter: Scatter;
}

/** The families of painted textures in the variant map: every era of Nusantara, each with a few variants. */
export const TEXTURE_FAMILIES = {
  "tanah-kampung": { variants: [1, 2, 3, 4], metresPerTile: 2.5, scatter: "turn" },
  "tanah-laterit": { variants: [1, 2, 3], metresPerTile: 2.5, scatter: "turn" },
  serasah: { variants: [1, 2, 3], metresPerTile: 1.5, scatter: "turn" },
  pasir: { variants: [2, 3, 4], metresPerTile: 2.5, scatter: "turn" },
  "lumpur-pematang": { variants: [1, 4, 7], metresPerTile: 2, scatter: "turn" },
  kerikil: { variants: [1, 2, 3], metresPerTile: 1.2, scatter: "turn" },
  "rumput-liar": { variants: [1, 3, 4, 5], metresPerTile: 1.5, scatter: "turn" },
  beton: { variants: [1, 2, 3], metresPerTile: 2, scatter: "turn" },
  paving: { variants: [1, 2, 3], metresPerTile: 1.5, scatter: "none" },
  aspal: { variants: [1, 3, 4], metresPerTile: 2.5, scatter: "turn" },
  tegel: { variants: [1, 2, 3], metresPerTile: 1.5, scatter: "none" },
  terazo: { variants: [1, 2], metresPerTile: 1.5, scatter: "turn" },
  andesit: { variants: [1, 2, 3], metresPerTile: 2, scatter: "turn" },
  "batu-sungai": { variants: [1, 2, 3], metresPerTile: 1.5, scatter: "turn" },
  "relief-candi": { variants: [1, 2], metresPerTile: 1.5, scatter: "none" },
  plester: { variants: [1, 2, 3], metresPerTile: 2, scatter: "turn" },
  bata: { variants: [1, 2], metresPerTile: 1.6, scatter: "none" },
  "papan-cat": { variants: [1, 2], metresPerTile: 1.6, scatter: "none" },
  gedek: { variants: [1, 2, 3], metresPerTile: 1.2, scatter: "none" },
  seng: { variants: [1, 2], metresPerTile: 1.8, scatter: "none" },
  genteng: { variants: [1, 2, 3], metresPerTile: 1.6, scatter: "none" },
  ijuk: { variants: [1, 2], metresPerTile: 1.6, scatter: "shift" },
  rumbia: { variants: [1, 2], metresPerTile: 1.6, scatter: "shift" },
  jati: { variants: [1, 2], metresPerTile: 1.2, scatter: "shift" },
  "jati-ukir": { variants: [1, 2], metresPerTile: 1, scatter: "none" },
  bambu: { variants: [1, 2], metresPerTile: 1.2, scatter: "none" },
  "kayu-perahu": { variants: [1, 2], metresPerTile: 1.6, scatter: "shift" },
  tenun: { variants: [1, 2], metresPerTile: 0.8, scatter: "none" },
  batik: { variants: [1, 2], metresPerTile: 1, scatter: "none" },
  anyaman: { variants: [1, 2], metresPerTile: 1, scatter: "none" },
  perunggu: { variants: [1], metresPerTile: 1, scatter: "turn" },
  prada: { variants: [1], metresPerTile: 0.8, scatter: "turn" },
  besi: { variants: [1, 2], metresPerTile: 1.5, scatter: "turn" },
  "daun-pisang": { variants: [1, 2], metresPerTile: 1, scatter: "none" },
  "kulit-beringin": { variants: [1, 2], metresPerTile: 1.5, scatter: "shift" },
  lambung: { variants: [1, 2, 3], metresPerTile: 2, scatter: "none" },
  "panel-surya": { variants: [1, 2], metresPerTile: 1.5, scatter: "none" },
  "lantai-kota-terapung": { variants: [1, 2, 3], metresPerTile: 2, scatter: "none" },
  "logam-anodize": { variants: [2, 3], metresPerTile: 1, scatter: "none" },
  "batu-melayang": { variants: [1, 2, 3], metresPerTile: 2, scatter: "turn" },
  "akar-beringin": { variants: [1, 2], metresPerTile: 1.5, scatter: "shift" },
  daluang: { variants: [1, 2], metresPerTile: 1, scatter: "turn" },
} as const satisfies Readonly<Record<string, TextureFamily>>;

type Families = typeof TEXTURE_FAMILIES;
export type DaluangFamily = keyof Families;

/** One painted variant by its file name, such as "tanah-kampung-3". */
export type DaluangVariant = {
  [Family in DaluangFamily]: `${Family}-${Families[Family]["variants"][number]}`;
}[DaluangFamily];

/** A family whose variants may be scattered over one surface (its scatter is not "none"). */
export type ScatteredFamily = {
  [Family in DaluangFamily]: Families[Family]["scatter"] extends "none" ? never : Family;
}[DaluangFamily];

export const isFamily = (name: string): name is DaluangFamily => has(TEXTURE_FAMILIES, name);

function namesOf(family: DaluangFamily): readonly string[] {
  const nameOf = (variant: number) => `${family}-${variant}`;
  return map(TEXTURE_FAMILIES[family].variants, nameOf);
}

const VARIANT_NAMES: readonly string[] = flatMap(filter(keys(TEXTURE_FAMILIES), isFamily), namesOf);

export const isVariant = (name: string): name is DaluangVariant => includes(VARIANT_NAMES, name);

/** The file names of a family's variants, in the order the shader numbers them. */
export const variantsOf = (family: DaluangFamily): DaluangVariant[] => filter(namesOf(family), isVariant);
