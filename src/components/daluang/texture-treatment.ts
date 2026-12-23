import { get, replace } from "lodash-es";

/**
 * How the foundation (Fondasi C+B) reuses a painted texture instead of flattening it away. Every number is a strength
 * from 0 to 1; all of it is worked out from the texture itself, so no new file is downloaded.
 */
export interface TextureTreatment {
  /** T1: the texture's grooves, grain and cracks drawn as ink lines over the flat field. */
  readonly grain: number;
  /** The field taken in grey before it snaps to the palette: zinc reads as paper grey, not as a blue of its own. */
  readonly grey: number;
  /** T3: the texture's own pattern kept, each pixel snapped to the palette, instead of its average colour. */
  readonly motif: number;
  /** Thin as a leaf: lit from either side, so a leaf against the sun is not a black shape. */
  readonly thin: number;
}

const FLAT: TextureTreatment = { grain: 0, grey: 0, motif: 0, thin: 0 };
const INKED_GRAIN: TextureTreatment = { grain: 1, grey: 0, motif: 0, thin: 0 };
const GREY_GRAIN: TextureTreatment = { grain: 1, grey: 1, motif: 0, thin: 0 };
const OWN_MOTIF: TextureTreatment = { grain: 0.6, grey: 0, motif: 1, thin: 0 };
/** Cloth keeps its own woven or drawn motif in palette inks, with only a light trace of its threads; motif 2 marks a
 * cloth, whose darker motif is printed in soga tua so it never sinks into a soga cloth (see foundation.ts). */
const CLOTH_MOTIF: TextureTreatment = { grain: 0.3, grey: 0, motif: 2, thin: 0 };
/** A leaf: its veins drawn as ink lines, lit from either side. */
const LEAF: TextureTreatment = { grain: 0.7, grey: 0, motif: 0, thin: 1 };

/** The three families of the first trial; the rest stay flat until each is judged (see f1/tekstur-42.md). */
const TREATMENTS: Readonly<Record<string, TextureTreatment>> = {
  seng: GREY_GRAIN,
  "seng-bercat": GREY_GRAIN,
  "papan-cat": INKED_GRAIN,
  "papan-kayu-aus": INKED_GRAIN,
  "tegel-kunci": OWN_MOTIF,
  /* A caping's woven rattan: its weave drawn as lines, so the hat reads as a hat on a phone. */
  "anyaman-rotan": INKED_GRAIN,
  "daun-pisang": LEAF,
  /* L6: the cloth on the line, the porters' and the figures' clothes show the batik and tenun the textures carry. */
  tenun: CLOTH_MOTIF,
  "tenun-soga": CLOTH_MOTIF,
  batik: CLOTH_MOTIF,
  "batik-nila": CLOTH_MOTIF,
  anyaman: INKED_GRAIN,
};

/** A texture's family: its name without the variant number. */
const familyOf = (texture: string) => replace(texture, /-\d+$/, "");

export const treatmentOf = (texture: string): TextureTreatment => get(TREATMENTS, familyOf(texture), FLAT);
