import { Color, Uniform } from "three";
import { Effect } from "postprocessing";
import { map } from "lodash-es";
import { DALUANG_COLORS } from "./palette";

/** The inks a picture may be painted with: the five of Realisme Daluang and the muted green of kampung leaves. */
const RAMP_INKS: readonly string[] = [
  DALUANG_COLORS.ink,
  DALUANG_COLORS.nila,
  DALUANG_COLORS.soga,
  DALUANG_COLORS.gold,
  DALUANG_COLORS.paper,
  "#7a8a42",
];

/**
 * Ink ramp, the screen layer: each colour is pulled toward the inks it is closest to, compared by eye (square-root
 * light) rather than by numbers, so painted textures from many sources share one palette. The pixel keeps most of its
 * own lightness, so shading survives; the inks only take over its hue.
 */
const INK_RAMP_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 inks[6];
  uniform float strength;

  vec3 asSeen(vec3 colour) { return sqrt(max(colour, 0.0)); }
  float lightnessOf(vec3 colour) { return dot(asSeen(colour), vec3(0.299, 0.587, 0.114)); }

  void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
    vec3 seen = asSeen(inputColor.rgb);
    vec3 total = vec3(0.0);
    float weights = 0.0;
    for (int index = 0; index < 6; index++) {
      vec3 apart = seen - asSeen(inks[index]);
      float weight = exp(-dot(apart, apart) * 22.0);
      total += inks[index] * weight;
      weights += weight;
    }
    vec3 inked = total / max(weights, 0.0001);
    float ownLightness = lightnessOf(inputColor.rgb);
    float inkLightness = max(lightnessOf(inked), 0.04);
    vec3 relit = inked * pow(ownLightness / inkLightness, 2.0);
    vec3 painted = mix(inked, relit, 0.7);
    outputColor = vec4(mix(inputColor.rgb, painted, strength), inputColor.a);
  }
`;

const inkUniformOf = (hex: string) => new Color(hex);

/** The ink ramp screen pass; place it after the film tone and before the ink lines. */
export class InkRampEffect extends Effect {
  constructor(strength: number) {
    const uniforms = new Map<string, Uniform>([
      ["inks", new Uniform(map(RAMP_INKS, inkUniformOf))],
      ["strength", new Uniform(strength)],
    ]);
    super("InkRampEffect", INK_RAMP_FRAGMENT_SHADER, { uniforms });
  }
}
