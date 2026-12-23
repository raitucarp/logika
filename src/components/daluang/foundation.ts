import { Color, Uniform, Vector3 } from "three";
import { map } from "lodash-es";
import { DALUANG_COLORS } from "./palette";

/**
 * Fondasi C + B: every surface is one flat field of a locked palette (no photographic texture, no relief, no gloss),
 * lit in three hard steps: the face toward the sun, the half turned away, and the shade side in nila. A cast shadow on
 * a level surface is a hard silhouette of black ink (or nila, to compare), the proof of where the light comes from.
 * Shared uniforms switch it on everywhere at once without recompiling, as the other pillars do.
 */
export const FOUNDATION_UNIFORM = new Uniform(0);
/** 0: cast shadows in black ink (direction C); 1: in nila (direction B). */
export const SHADOW_INK_UNIFORM = new Uniform(0);
/** The direction toward the sun in the world, so shading needs no light loop of its own. */
export const SUN_DIRECTION_UNIFORM = new Uniform(new Vector3(0, 1, 0));

/** The inks of the palette; each but paper is also used half mixed with paper, a lighter field of the same ink. */
const FOUNDATION_INKS: readonly string[] = [
  DALUANG_COLORS.paper,
  DALUANG_COLORS.soga,
  DALUANG_COLORS.gold,
  DALUANG_COLORS.nila,
  DALUANG_COLORS.ink,
  "#6f7d3c",
];
const linearOf = (hex: string) => new Color(hex);
/** Colours in the shader are linear: three turns these sRGB inks into linear light. */
export const FOUNDATION_INK_UNIFORM = new Uniform(map(FOUNDATION_INKS, linearOf));
const INK_COUNT = FOUNDATION_INKS.length;

export const FOUNDATION_FUNCTIONS = /* glsl */ `
  uniform float daluangFoundation;
  uniform float daluangTextureGrain;
  uniform float daluangGrey;
  uniform float daluangMotif;
  uniform float daluangThin;
  /* Set while the texture is read; 1 where its grain is drawn as an ink line, 1 where a cloth motif is darker. */
  float daluangGrainLine = 0.0;
  float daluangMotifDark = 0.0;
  uniform float daluangShadowInk;
  uniform vec3 daluangSunDirection;
  uniform vec3 daluangFoundationInks[${INK_COUNT}];

  vec3 daluangSeen(vec3 colour) { return sqrt(max(colour, 0.0)); }

  /* The field of the palette a colour belongs to. A grey keeps to the paper-to-ink scale by its lightness; a coloured
     surface takes the ink nearest in hue (soga, oker, nila or leaf), then the step of it nearest in lightness: thinned
     far, thinned half, or pure. */
  float daluangLightness(vec3 colour) { return dot(daluangSeen(colour), vec3(0.299, 0.587, 0.114)); }

  vec3 daluangNearestStep(vec3 pure, float lightness) {
    vec3 paper = daluangFoundationInks[0];
    /* Thinned, soga leans to oker: the soga muda of a print, never a pastel pink; thinned far, it is a cream oker. */
    float isSoga = step(distance(pure, daluangFoundationInks[1]), 0.001);
    vec3 far = mix(mix(pure, daluangFoundationInks[2], isSoga), paper, 0.72);
    vec3 halfway = mix(mix(pure, daluangFoundationInks[2], 0.65 * isSoga), paper, 0.5);
    float toFar = abs(daluangLightness(far) - lightness);
    float toHalf = abs(daluangLightness(halfway) - lightness);
    float toPure = abs(daluangLightness(pure) - lightness);
    vec3 lighter = toFar < toHalf ? far : halfway;
    return min(toFar, toHalf) < toPure ? lighter : pure;
  }

  vec3 daluangPaletteField(vec3 colour) {
    vec3 seen = daluangSeen(colour);
    float lightness = daluangLightness(colour);
    float chroma = max(seen.r, max(seen.g, seen.b)) - min(seen.r, min(seen.g, seen.b));
    if (chroma < 0.07) return daluangNearestStep(daluangFoundationInks[4], lightness);
    vec3 hue = normalize(seen - lightness);
    vec3 best = daluangFoundationInks[1];
    float closest = -2.0;
    for (int index = 1; index < ${INK_COUNT}; index++) {
      if (index == 4) continue;
      vec3 ink = daluangSeen(daluangFoundationInks[index]);
      float alike = dot(hue, normalize(ink - daluangLightness(daluangFoundationInks[index])));
      if (alike > closest) { closest = alike; best = daluangFoundationInks[index]; }
    }
    return daluangNearestStep(best, lightness);
  }
`;

/** A single texture read from its coarsest picture: the surface keeps only its average colour, one flat field. */
export const FOUNDATION_RESAMPLE = /* glsl */ `
  #if defined( USE_MAP ) && !defined( DALUANG_VARIANT )
    if (daluangFoundation > 0.5) {
      /* T1: a groove, a grain or a crack is darker than the texture around it, at the scale the screen shows it (the
         mipmaps pick that scale, so the lines never crawl into moire). */
      vec4 daluangFine = texture2D(map, vMapUv);
      vec4 daluangAround = texture2D(map, vMapUv, 2.5);
      float daluangFineLight = dot(daluangFine.rgb, vec3(0.299, 0.587, 0.114));
      float daluangAroundLight = dot(daluangAround.rgb, vec3(0.299, 0.587, 0.114));
      daluangGrainLine = step(daluangFineLight, daluangAroundLight * 0.8) * daluangTextureGrain * daluangTextureLines;
      /* daluangMotif 2 marks a cloth: its motif is printed in soga tua, never lost in the cloth's own soga. */
      float daluangMotifShare = min(daluangMotif, 1.0);
      vec4 daluangAverage = texture2D(map, vMapUv, 14.0);
      float daluangAverageLight = dot(daluangAverage.rgb, vec3(0.299, 0.587, 0.114));
      daluangMotifDark = step(1.5, daluangMotif) * step(daluangFineLight, daluangAverageLight * 0.85);
      daluangDetail = mix(daluangMaterialDetail(daluangFineLight, daluangAverage), 1.0, daluangMotifShare);
      /* T3: a motif keeps its own pattern; any other texture is read as its average colour, one flat field. */
      vec4 daluangField = mix(daluangAverage, daluangFine, daluangMotifShare);
      diffuseColor = vec4(diffuse, opacity) * daluangField;
    }
  #endif
`;

/** After three has coloured the surface: the colour snaps to its field of the palette. */
export const FOUNDATION_FIELD = /* glsl */ `
  if (daluangFoundation > 0.5) {
    /* A grey material (zinc) keeps to the light end of the scale: paper grey to paper, never ink. */
    float daluangLight = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
    vec3 daluangGreyed = mix(diffuseColor.rgb, vec3(0.45 + 0.55 * daluangLight), daluangGrey);
    /* A leaf leans to a dim olive, toward oker, as a printed leaf is: never a fresh green. */
    vec3 daluangDimmed = mix(daluangGreyed, daluangFoundationInks[2] * 0.8, 0.3 * daluangThin);
    vec3 daluangPrinted = daluangPaletteField(daluangDimmed) * daluangDetail;
    /* Soga tua (#6d3629) for the motif on a warm cloth. */
    float daluangWarmCloth = step(daluangPrinted.b * 1.8, daluangPrinted.r);
    diffuseColor.rgb = mix(daluangPrinted, vec3(0.153, 0.037, 0.024), daluangMotifDark * daluangWarmCloth);
  }
`;

/** Before the lights: relief from normal maps is dropped, so a field stays flat. */
export const FOUNDATION_FLAT_NORMAL = /* glsl */ `
  if (daluangFoundation > 0.5) normal = nonPerturbedNormal;
`;
