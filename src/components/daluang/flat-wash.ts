import { Uniform } from "three";

/**
 * Sapuan datar: a painted texture keeps its hue but its brightness settles into a few flat washes, as a hand-painted
 * surface in Pentiment or Sable does, instead of the busy, photographic detail of the source. One uniform, shared by
 * every inked surface, switches it on with the ink ramp.
 */
export const FLAT_WASH_UNIFORM = new Uniform(0);

/** How many washes of brightness a surface keeps. */
const WASH_STEPS = 4;

export const FLAT_WASH_FUNCTIONS = /* glsl */ `
  uniform float daluangFlatWash;
`;

/** Before the wash, a single texture is read again from a coarser mipmap, so fine detail blurs into broad areas. */
export const FLAT_WASH_RESAMPLE = /* glsl */ `
  #if defined( USE_MAP ) && !defined( DALUANG_VARIANT )
    if (daluangFlatWash > 0.5) diffuseColor = vec4(diffuse, opacity) * texture2D(map, vMapUv, 2.5);
  #endif
`;

/** Runs after three has coloured the surface from its texture; detail finer than a wash is painted over. */
export const FLAT_WASH = /* glsl */ `
  if (daluangFlatWash > 0.5) {
    float brightness = max(dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)), 0.001);
    float settled = (floor(brightness * ${WASH_STEPS.toFixed(1)}) + 0.6) / ${WASH_STEPS.toFixed(1)};
    vec3 hue = diffuseColor.rgb / brightness;
    diffuseColor.rgb = mix(diffuseColor.rgb, hue * settled, 0.85);
  }
`;
