import { FLAT_WASH_UNIFORM } from "./flat-wash";
import { FOUNDATION_INK_UNIFORM, FOUNDATION_UNIFORM, SHADOW_INK_UNIFORM, SUN_DIRECTION_UNIFORM } from "./foundation";
import { NILA_FAMILY_UNIFORM, TEXTURE_LINES_UNIFORM, TEXTURE_MATERIAL_UNIFORM } from "./foundation-glaze";
import { LANTERN_COUNT_UNIFORM, LANTERN_UNIFORM, NIGHT_UNIFORM } from "./foundation-night";
import { NILA_SHADE_UNIFORM } from "./nila-shade";
import {
  FOOTPRINT_ON_UNIFORM,
  FOOTPRINT_UNIFORM,
  INK_SEEP_UNIFORM,
  PAPER_EDGE_UNIFORM,
  WORLD_FLOOR_UNIFORM,
} from "./paper-edge";

/**
 * The switches every inked surface shares: one object, so a material with uniforms of its own (the harbour's water)
 * cannot fall behind when a pillar gains one. A uniform a material leaves out reads 0 in the shader.
 */
export const SHARED_INK_UNIFORMS = {
  daluangPaperEdge: PAPER_EDGE_UNIFORM,
  daluangSeep: INK_SEEP_UNIFORM,
  daluangNilaShade: NILA_SHADE_UNIFORM,
  daluangFlatWash: FLAT_WASH_UNIFORM,
  daluangFoundation: FOUNDATION_UNIFORM,
  daluangShadowInk: SHADOW_INK_UNIFORM,
  daluangSunDirection: SUN_DIRECTION_UNIFORM,
  daluangFoundationInks: FOUNDATION_INK_UNIFORM,
  daluangFootprint: FOOTPRINT_UNIFORM,
  daluangFootprintOn: FOOTPRINT_ON_UNIFORM,
  daluangFloor: WORLD_FLOOR_UNIFORM,
  daluangNight: NIGHT_UNIFORM,
  daluangLanterns: LANTERN_UNIFORM,
  daluangLanternCount: LANTERN_COUNT_UNIFORM,
  daluangNilaFamily: NILA_FAMILY_UNIFORM,
  daluangTextureMaterial: TEXTURE_MATERIAL_UNIFORM,
  daluangTextureLines: TEXTURE_LINES_UNIFORM,
};
