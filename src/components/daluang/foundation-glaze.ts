import { Color, Uniform } from "three";
import { map } from "lodash-es";

/**
 * Fondasi, V1 and V2 (from a scan of the site's 260 illustrations): nila is never one flat colour. A shadow is a
 * glaze of one of four nila families over the material's own dark, chosen by how deep it lies and whether water is
 * near, and drifting slowly over the ground. A painted texture stays a real material: its own light and dark
 * detail is kept on top of the palette field, so only its hue is locked to the palette.
 */
const NILA_FAMILY: readonly string[] = [
  /* teal-nila: open water and its reflections */
  "#2c5559",
  /* nila inti: the open shadow, more than half of all nila in the illustrations */
  "#1a3f4a",
  /* nila-tinta: deep shadow, walls turned from the light */
  "#1d2630",
  /* tinta-ungu: the darkest gaps */
  "#1d1f2d",
];
const linearOf = (hex: string) => new Color(hex);
export const NILA_FAMILY_UNIFORM = new Uniform(map(NILA_FAMILY, linearOf));
/** 1: a painted texture keeps its own light and dark detail (V2); 0: one flat field. */
export const TEXTURE_MATERIAL_UNIFORM = new Uniform(1);
/** 1: a texture's grooves and grain are also drawn as ink lines (T1); 0: the material alone. */
export const TEXTURE_LINES_UNIFORM = new Uniform(1);

export const GLAZE_FUNCTIONS = /* glsl */ `
  uniform vec3 daluangNilaFamily[4];
  uniform float daluangTextureMaterial;
  uniform float daluangTextureLines;
  /* Set while the texture is read: how much lighter or darker this texel is than the texture's average. */
  float daluangDetail = 1.0;

  float daluangGlazeHash(vec2 cell) { return fract(sin(dot(cell, vec2(41.31, 289.17))) * 15731.743); }

  float daluangGlazeDrift(vec2 place) {
    vec2 cell = floor(place);
    vec2 within = smoothstep(0.0, 1.0, fract(place));
    float lower = mix(daluangGlazeHash(cell), daluangGlazeHash(cell + vec2(1.0, 0.0)), within.x);
    float upper = mix(daluangGlazeHash(cell + vec2(0.0, 1.0)), daluangGlazeHash(cell + vec2(1.0)), within.x);
    return mix(lower, upper, within.y);
  }

  /* V2: the texel's light against the texture's average, held to a quiet range; the mipmaps soften it with distance. */
  float daluangMaterialDetail(float fineLight, vec4 average) {
    float averageLight = max(dot(average.rgb, vec3(0.299, 0.587, 0.114)), 0.02);
    return clamp(mix(1.0, fineLight / averageLight, daluangTextureMaterial), 0.72, 1.22);
  }

  /* V1: a nila glaze over the material's own dark. Open ground takes nila inti, drifting toward teal-nila or
     tinta-ungu; a wall turned upright takes nila-tinta; near water, teal-nila. */
  vec3 daluangGlaze(vec3 painted, vec3 world, float level, float wet) {
    float drift = daluangGlazeDrift(world.xz * 0.45);
    vec3 family = daluangNilaFamily[1];
    family = mix(family, daluangNilaFamily[0], clamp(wet + smoothstep(0.62, 0.8, drift) * 0.7, 0.0, 1.0));
    family = mix(family, daluangNilaFamily[3], smoothstep(0.25, 0.08, drift) * 0.6);
    family = mix(family, daluangNilaFamily[2], (1.0 - level) * 0.7);
    /* Mixed as seen, not in linear light, where the dark nila would vanish under any lighter surface. */
    vec3 glazed = mix(daluangSeen(family), daluangSeen(painted) * 0.35, 0.14) * (0.85 + 0.3 * daluangLightness(painted));
    return glazed * glazed;
  }
`;
