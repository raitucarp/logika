import { replace } from "lodash-es";
import { FLAT_WASH, FLAT_WASH_FUNCTIONS, FLAT_WASH_RESAMPLE } from "./flat-wash";
import { FOUNDATION_FIELD, FOUNDATION_FLAT_NORMAL, FOUNDATION_FUNCTIONS, FOUNDATION_RESAMPLE } from "./foundation";
import { FOUNDATION_SHADE } from "./foundation-shade";
import { GLAZE_FUNCTIONS } from "./foundation-glaze";
import { FOUNDATION_NIGHT, NIGHT_FUNCTIONS } from "./foundation-night";
import { NILA_SHADE_FUNCTIONS, NILA_SHADE_WASH } from "./nila-shade";
import { PAPER_EDGE_BLEED, PAPER_EDGE_CLIP, PAPER_EDGE_FUNCTIONS } from "./paper-edge";
import { SILHOUETTE_FUNCTIONS } from "./silhouette";
import { ShaderChunk } from "three";

/**
 * Tinta Daluang, the material layer: sunlight falls on a form in three painted bands (lit, half, shade) instead of a
 * smooth gradient, and the edge between them wavers with the grain of the material so it reads as a brush stroke.
 * Sun shadows step the same way. Shade is left to the sky light, which leans nila, so it turns blue, never grey.
 * Roughness, metalness and relief stay physical, so bronze still shines and teak still reads as wood.
 */

/** Ties each point of a surface to the world, so the painted edge stays put as the camera moves. */
export const INK_VERTEX_SHADER = /* glsl */ `
  varying vec3 vDaluangWorld;
  uniform float windStrength;
  uniform float windTime;

  void main() {
    vec3 swayed = position;
    float reach = max(position.y, 0.0);
    swayed.x += sin(windTime * 1.7 + position.y * 2.3) * windStrength * reach;
    swayed.z += sin(windTime * 1.3 + position.x * 3.1) * windStrength * 0.6 * reach;
    csm_Position = swayed;
    vDaluangWorld = (modelMatrix * vec4(swayed, 1.0)).xyz;
  }
`;

const BAND_FUNCTIONS = /* glsl */ `
  varying vec3 vDaluangWorld;

  float daluangCellRandom(vec3 cell) {
    return fract(sin(dot(cell, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
  }

  /*
   * Smooth along all three axes. Blending only along x and y left a step at every cell along z, which painted a
   * level surface (the sea, a floor) with a grid of little squares wherever its light sat near a band's edge.
   */
  float daluangGrain(vec3 place) {
    vec3 cell = floor(place * 7.0);
    vec3 within = fract(place * 7.0);
    vec3 smoothed = within * within * (3.0 - 2.0 * within);
    vec2 offset = vec2(1.0, 0.0);
    float near = mix(
      mix(daluangCellRandom(cell), daluangCellRandom(cell + offset.xyy), smoothed.x),
      mix(daluangCellRandom(cell + offset.yxy), daluangCellRandom(cell + offset.xxy), smoothed.x),
      smoothed.y
    );
    float far = mix(
      mix(daluangCellRandom(cell + offset.yyx), daluangCellRandom(cell + offset.xyx), smoothed.x),
      mix(daluangCellRandom(cell + offset.yxx), daluangCellRandom(cell + offset.xxx), smoothed.x),
      smoothed.y
    );
    return mix(near, far, smoothed.z);
  }

  /* Lit, half and shade, with an edge that wavers like a brush. */
  float daluangInkBand(float light) {
    float waver = (daluangGrain(vDaluangWorld) - 0.5) * 0.09;
    float halfLit = smoothstep(0.08 + waver, 0.11 + waver, light);
    float lit = smoothstep(0.42 + waver, 0.46 + waver, light);
    return halfLit * mix(0.36, 1.0, lit);
  }
`;

const SHADOW_FUNCTION = /* glsl */ `
  #ifdef USE_SHADOWMAP
  /* Since three r182 a PCF shadow map is sampled with hardware comparison; the ink shadow takes whichever it is. */
  #if defined( SHADOWMAP_TYPE_PCF )
    #define DALUANG_SHADOW_SAMPLER sampler2DShadow
  #else
    #define DALUANG_SHADOW_SAMPLER sampler2D
  #endif
  float daluangInkShadow(DALUANG_SHADOW_SAMPLER map, vec2 size, float intensity, float bias, float radius, vec4 coord) {
    float shadow = getShadow(map, size, intensity, bias, radius, coord);
    float waver = (daluangGrain(vDaluangWorld) - 0.5) * 0.16;
    float lit = smoothstep(0.3 + waver, 0.6 + waver, shadow);
    /* The silhouette sun gives no light: it only says which shadows are thrown by a shape of their own. */
    if (daluangIsSilhouetteSun(intensity)) {
      daluangSilhouetteDepth = max(daluangSilhouetteDepth, 1.0 - lit);
      return 1.0;
    }
    daluangRecordShade(lit);
    /* Painted in nila, the shade may sink deeper: the dye, not black, carries it. */
    return mix(mix(0.22, 0.1, daluangNilaShade), 1.0, lit);
  }
  #endif
`;

const SMOOTH_SUNLIGHT = "vec3 irradiance = dotNL * directLight.color;";
const BANDED_SUNLIGHT = "vec3 irradiance = daluangInkBand( dotNL ) * directLight.color;";
const SMOOTH_SHADOW = "? getShadow( directionalShadowMap";
const BANDED_SHADOW = "? daluangInkShadow( directionalShadowMap";

/** The keyword that switches the patches on: it appears in the ink vertex shader. */
const INK_KEYWORD = "vDaluangWorld";

/** Where the ink layer enters three's own standard material, without copying the rest of it. */
export const INK_PATCHES = {
  [INK_KEYWORD]: {
    "#include <lights_pars_begin>": `${ShaderChunk.lights_pars_begin}\n${BAND_FUNCTIONS}\n${NILA_SHADE_FUNCTIONS}\n${SILHOUETTE_FUNCTIONS}\n${PAPER_EDGE_FUNCTIONS}`,
    "#include <clipping_planes_fragment>": `${ShaderChunk.clipping_planes_fragment}\n${PAPER_EDGE_CLIP}`,
    /* Declared first of all, so the scattered-variant code, which comes before three's lights, can read it too. */
    "#include <common>": `${ShaderChunk.common}\n${FLAT_WASH_FUNCTIONS}\n${FOUNDATION_FUNCTIONS}\n${GLAZE_FUNCTIONS}\n${NIGHT_FUNCTIONS}`,
    "#include <color_fragment>": `${FLAT_WASH_RESAMPLE}\n${FOUNDATION_RESAMPLE}\n${ShaderChunk.color_fragment}\n${FLAT_WASH}\n${FOUNDATION_FIELD}`,
    "#include <opaque_fragment>": `${NILA_SHADE_WASH}\n${FOUNDATION_SHADE}\n${FOUNDATION_NIGHT}\n${ShaderChunk.opaque_fragment}`,
    "#include <dithering_fragment>": `${ShaderChunk.dithering_fragment}\n${PAPER_EDGE_BLEED}`,
    "#include <lights_physical_pars_fragment>": replace(
      ShaderChunk.lights_physical_pars_fragment,
      SMOOTH_SUNLIGHT,
      BANDED_SUNLIGHT
    ),
    "#include <shadowmap_pars_fragment>": `${ShaderChunk.shadowmap_pars_fragment}\n${SHADOW_FUNCTION}`,
    "#include <lights_fragment_begin>": `${FOUNDATION_FLAT_NORMAL}\n${replace(ShaderChunk.lights_fragment_begin, SMOOTH_SHADOW, BANDED_SHADOW)}`,
  },
};
