import { Uniform } from "three";

/**
 * Bayangan nila: a cast shadow is painted, not computed. It sinks deeper, turns the blue of nila dye, pools darker
 * along its edge where a wash dries, and granulates where pigment settles into the grain of the surface. One uniform,
 * shared by every inked surface, switches it on without recompiling.
 */
export const NILA_SHADE_UNIFORM = new Uniform(0);

/** Declared beside the banded shadow: the sun's shadow function records how deep in shadow this point lies. */
export const NILA_SHADE_FUNCTIONS = /* glsl */ `
  uniform float daluangNilaShade;
  float daluangShadeDepth = 0.0;
  float daluangShadeEdge = 0.0;

  void daluangRecordShade(float lit) {
    daluangShadeDepth = max(daluangShadeDepth, 1.0 - lit);
    daluangShadeEdge = max(daluangShadeEdge, 4.0 * lit * (1.0 - lit));
  }
`;

/** Runs on the finished colour of a surface, before it is written out. */
export const NILA_SHADE_WASH = /* glsl */ `
  if (daluangNilaShade > 0.5) {
    float settled = daluangGrain(vDaluangWorld * 6.0);
    float granulated = mix(0.82, 1.12, settled);
    float wash = daluangShadeDepth * granulated + daluangShadeEdge * 0.35;
    vec3 nila = vec3(0.16, 0.30, 0.46);
    vec3 dyed = outgoingLight * nila * 1.6;
    outgoingLight = mix(outgoingLight, dyed, clamp(wash, 0.0, 1.0) * 0.8);
  }
`;
