import { Effect, EffectAttribute } from "postprocessing";
import { Color, Uniform, type Texture } from "three";
import { DALUANG_COLORS } from "./palette";

/**
 * Tinta Daluang, the screen layer: ink contours where depth jumps (silhouettes) and where surfaces fold (creases),
 * wavering slightly like a hand-drawn line and thinning with distance; fine nila hatching only in the deepest shade; and the
 * fibres of daluang paper over everything. Contours come from a Sobel filter over depth and normals, after Maxime
 * Heckel's Moebius-style post-processing for React Three Fiber.
 */
const INK_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D normalBuffer;
  uniform sampler2D paperFibre;
  uniform vec3 inkColor;
  uniform vec3 distantInkColor;
  uniform float creaseWeight;
  uniform float hatchWeight;
  uniform float fibreWeight;

  float inkHash(vec2 place) {
    vec3 mixed = fract(vec3(place.xyx) * 0.1031);
    mixed += dot(mixed, mixed.yzx + 33.33);
    return fract((mixed.x + mixed.y) * mixed.z);
  }

  float distanceAt(vec2 place) {
    return -getViewZ(readDepth(place));
  }

  vec3 normalAt(vec2 place) {
    return textureLod(normalBuffer, place, 0.0).rgb * 2.0 - 1.0;
  }

  void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
    float viewDistance = -getViewZ(depth);
    vec2 pixel = uv * resolution;
    vec2 jitter = vec2(inkHash(floor(pixel / 5.0)), inkHash(floor(pixel / 5.0) + 17.0)) - 0.5;
    vec2 waver = vec2(sin(pixel.y * 0.07), cos(pixel.x * 0.07)) * 0.5 + jitter;
    float thickness = mix(1.5, 0.75, smoothstep(12.0, 45.0, viewDistance));

    float depthAcross = 0.0;
    float depthDown = 0.0;
    vec3 normalAcross = vec3(0.0);
    vec3 normalDown = vec3(0.0);
    for (int column = -1; column <= 1; column++) {
      for (int row = -1; row <= 1; row++) {
        vec2 offset = vec2(float(column), float(row));
        vec2 place = uv + (offset + waver * 0.35) * texelSize * thickness;
        float weightAcross = offset.x * (row == 0 ? 2.0 : 1.0);
        float weightDown = offset.y * (column == 0 ? 2.0 : 1.0);
        float sampledDistance = distanceAt(place);
        vec3 sampledNormal = normalAt(place);
        depthAcross += sampledDistance * weightAcross;
        depthDown += sampledDistance * weightDown;
        normalAcross += sampledNormal * weightAcross;
        normalDown += sampledNormal * weightDown;
      }
    }
    float silhouette = smoothstep(0.06, 0.16, length(vec2(depthAcross, depthDown)) / max(viewDistance, 0.001));
    float crease = smoothstep(0.7, 1.4, length(normalAcross) + length(normalDown)) * creaseWeight;
    float line = max(silhouette, crease) * (0.75 + 0.25 * inkHash(floor(pixel / 3.0)));
    vec3 lineColor = mix(inkColor, distantInkColor, smoothstep(10.0, 40.0, viewDistance));

    float brightness = dot(inputColor.rgb, vec3(0.2126, 0.7152, 0.0722));
    float darkness = 1.0 - smoothstep(0.012, 0.04, brightness);
    float stroke = smoothstep(0.86, 0.97, fract((pixel.x + pixel.y) / 6.0));
    float hatch = darkness * stroke * hatchWeight;

    float fibre = texture2D(paperFibre, pixel / 900.0).r;
    vec3 papered = inputColor.rgb * mix(1.0, 0.9 + 0.2 * fibre, fibreWeight);
    vec3 hatched = mix(papered, distantInkColor, hatch * 0.45);
    outputColor = vec4(mix(hatched, lineColor, line * 0.85), inputColor.a);
  }
`;

export interface InkDetail {
  /** Lines where surfaces fold, not only around silhouettes; needs the normal buffer. */
  readonly hasCreases: boolean;
  readonly hasHatching: boolean;
}

const weightOf = (isOn: boolean) => Number(isOn);

/** The Tinta Daluang screen pass; give it the scene's normals and a paper fibre texture. */
export class DaluangInkEffect extends Effect {
  constructor(normals: Texture | null, paperFibre: Texture, { hasCreases, hasHatching }: InkDetail) {
    const uniforms = new Map<string, Uniform>([
      ["normalBuffer", new Uniform(normals)],
      ["paperFibre", new Uniform(paperFibre)],
      ["inkColor", new Uniform(new Color(DALUANG_COLORS.ink))],
      ["distantInkColor", new Uniform(new Color(DALUANG_COLORS.nila))],
      ["creaseWeight", new Uniform(weightOf(hasCreases && normals !== null))],
      ["hatchWeight", new Uniform(weightOf(hasHatching))],
      ["fibreWeight", new Uniform(1)],
    ]);
    super("DaluangInkEffect", INK_FRAGMENT_SHADER, {
      attributes: EffectAttribute.CONVOLUTION | EffectAttribute.DEPTH,
      uniforms,
    });
  }
}
