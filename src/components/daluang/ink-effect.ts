import { Effect, EffectAttribute } from "postprocessing";
import { Color, Uniform, type Texture, type WebGLRenderer, type WebGLRenderTarget } from "three";
import { ThreeSetup } from "./three-setup";
import { DALUANG_COLORS } from "./palette";
import type { InkDetail } from "./ink-detail";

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
  uniform float paperEdgeWeight;
  uniform float lineStyleWeight;
  uniform float boilTime;
  uniform float foundationWeight;

  float inkHash(vec2 place) {
    vec3 mixed = fract(vec3(place.xyx) * 0.1031);
    mixed += dot(mixed, mixed.yzx + 33.33);
    return fract((mixed.x + mixed.y) * mixed.z);
  }

  float inkNoise(vec2 place) {
    vec2 cell = floor(place);
    vec2 within = fract(place);
    vec2 smoothed = within * within * (3.0 - 2.0 * within);
    float lower = mix(inkHash(cell), inkHash(cell + vec2(1.0, 0.0)), smoothed.x);
    float upper = mix(inkHash(cell + vec2(0.0, 1.0)), inkHash(cell + vec2(1.0)), smoothed.x);
    return mix(lower, upper, smoothed.y);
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
    /* Living lines: redrawn ten times a second, each time a little elsewhere, swelling and thinning along a stroke. */
    float boil = floor(boilTime * 10.0) * lineStyleWeight;
    /* Smooth noise, not one random step per block of pixels: a stepped jitter breaks thin lines into stairs. */
    vec2 jitter = vec2(inkNoise(pixel / 5.0 + boil * 7.31), inkNoise(pixel / 5.0 + 17.0 + boil * 3.17)) - 0.5;
    vec2 waver = vec2(sin(pixel.y * 0.07 + boil), cos(pixel.x * 0.07 - boil)) * 0.5 + jitter;
    float swell = mix(1.0, 0.55 + 1.3 * inkNoise(pixel / 70.0 + boil * 0.37), lineStyleWeight * (1.0 - foundationWeight));
    float thickness = mix(1.5, 0.75, smoothstep(12.0, 45.0, viewDistance)) * swell * mix(1.0, 1.4, lineStyleWeight);
    /* The foundation's line is one steady width on screen, near or far: about 3 px on a wide screen, 2 on a phone. */
    thickness = mix(thickness, clamp(resolution.x / 1440.0 * 1.9, 1.15, 2.1), foundationWeight);
    float reach = mix(0.35, 0.7, lineStyleWeight) * mix(1.0, 0.5, foundationWeight);

    float depthAcross = 0.0;
    float depthDown = 0.0;
    vec3 normalAcross = vec3(0.0);
    vec3 normalDown = vec3(0.0);
    for (int column = -1; column <= 1; column++) {
      for (int row = -1; row <= 1; row++) {
        vec2 offset = vec2(float(column), float(row));
        vec2 place = uv + (offset + waver * reach) * texelSize * thickness;
        float weightAcross = offset.x * (row == 0 ? 2.0 : 1.0);
        float weightDown = offset.y * (column == 0 ? 2.0 : 1.0);
        float sampledDistance = distanceAt(place);
        /* Folds read from the nearest pixels, steady: wide, jittered samples see a small round thing's curve as a fold. */
        vec3 sampledNormal = normalAt(uv + offset * texelSize);
        depthAcross += sampledDistance * weightAcross;
        depthDown += sampledDistance * weightDown;
        normalAcross += sampledNormal * weightAcross;
        normalDown += sampledNormal * weightDown;
      }
    }
    float silhouette = smoothstep(0.06, 0.16, length(vec2(depthAcross, depthDown)) / max(viewDistance, 0.001));
    float crease = smoothstep(0.7, 1.4, length(normalAcross) + length(normalDown)) * creaseWeight;
    /* On a see-through page the depth and normal buffers still hold the whole slab: ink only what was drawn. */
    float drawn = mix(1.0, step(0.5, inputColor.a), paperEdgeWeight);
    float line = drawn * max(silhouette, crease) * mix(0.75 + 0.25 * inkNoise(pixel / 6.0), 1.0, foundationWeight);
    vec3 plainLine = mix(inkColor, distantInkColor, smoothstep(10.0, 40.0, viewDistance));
    /* A living line takes the dark of the colour it outlines, leaning nila, instead of one flat ink. */
    vec3 dyedLine = mix(inputColor.rgb * 0.3, distantInkColor, 0.3);
    /* Outlines stay dark ink, as in a drawn page; only the folds inside take the colour they outline. */
    vec3 lineColor = mix(mix(plainLine, dyedLine, lineStyleWeight * 0.75), inkColor, silhouette * lineStyleWeight * 0.8);
    /* The foundation draws every line, outline and fold, in the same black ink. */
    lineColor = mix(lineColor, inkColor, foundationWeight);

    float brightness = dot(inputColor.rgb, vec3(0.2126, 0.7152, 0.0722));
    float darkness = 1.0 - smoothstep(0.012, 0.04, brightness);
    float stroke = smoothstep(0.86, 0.97, fract((pixel.x + pixel.y) / 6.0));
    float hatch = darkness * stroke * hatchWeight * (1.0 - foundationWeight);

    float fibre = texture2D(paperFibre, pixel / 900.0).r;
    vec3 papered = inputColor.rgb * mix(1.0, 0.9 + 0.2 * fibre, fibreWeight * (1.0 - foundationWeight));
    vec3 hatched = mix(papered, distantInkColor, hatch * 0.45);
    vec3 inked = mix(hatched, lineColor, line * mix(0.85, 1.0, silhouette));
    /* On a see-through page only drawn surfaces may add colour: glow spilling onto the page would brighten it, as the
       canvas is premultiplied. */
    float coverage = mix(inputColor.a, smoothstep(0.3, 0.7, inputColor.a), paperEdgeWeight);
    /* Premultiplied for the see-through page; the foundation multiplies exactly, so a fading edge never turns whiter
       than the paper under it. */
    vec3 premultiplied = mix(min(inked, vec3(coverage)), inked * coverage, foundationWeight);
    outputColor = vec4(mix(inked, premultiplied, paperEdgeWeight), coverage);
  }
`;

const weightOf = (isOn: boolean) => Number(isOn);

/** The Tinta Daluang screen pass; give it the scene's normals and a paper fibre texture. */
export class DaluangInkEffect extends Effect {
  constructor(
    normals: Texture | null,
    paperFibre: Texture,
    { hasCreases, hasHatching, hasPaperEdge, hasInkLines, hasFoundation }: InkDetail
  ) {
    const uniforms = new Map<string, Uniform>([
      ["normalBuffer", new Uniform(normals)],
      ["paperFibre", new Uniform(paperFibre)],
      ["inkColor", new Uniform(new Color(DALUANG_COLORS.ink))],
      ["distantInkColor", new Uniform(new Color(DALUANG_COLORS.nila))],
      ["creaseWeight", new Uniform(weightOf(hasCreases && normals !== null))],
      ["hatchWeight", new Uniform(weightOf(hasHatching))],
      ["fibreWeight", new Uniform(1)],
      ["paperEdgeWeight", new Uniform(weightOf(hasPaperEdge))],
      ["lineStyleWeight", new Uniform(weightOf(hasInkLines))],
      ["boilTime", new Uniform(0)],
      ["foundationWeight", new Uniform(weightOf(hasFoundation))],
    ]);
    super("DaluangInkEffect", INK_FRAGMENT_SHADER, {
      attributes: EffectAttribute.CONVOLUTION | EffectAttribute.DEPTH,
      uniforms,
    });
  }

  /** Moves the lines' clock on; the shader redraws them ten times a second. */
  override update(renderer: WebGLRenderer, inputBuffer: WebGLRenderTarget, deltaTime = 0): void {
    const boil = this.uniforms.get("boilTime");
    if (boil) ThreeSetup.setUniform(boil, boil.value + deltaTime);
  }
}
