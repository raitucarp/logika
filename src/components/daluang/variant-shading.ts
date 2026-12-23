import { replace } from "lodash-es";
import { ShaderChunk } from "three";

/**
 * Scattered variants: a surface is cut into small triangular patches, and each corner of the triangle grid picks one
 * variant of the family, a random shift and (for materials without a direction) a random turn. Each point blends the
 * three corners around it, leaning on the brighter, higher paint, so the seam between two patches follows pebbles
 * and clods instead of a soft cross-fade. The tile never repeats in a visible grid.
 */

/** The keyword that switches the patches on: it is declared in the variant fragment shader. */
const VARIANT_KEYWORD = "daluangVariantColours";

export const VARIANT_FRAGMENT_SHADER = /* glsl */ `
  #define DALUANG_VARIANT
  uniform sampler2DArray ${VARIANT_KEYWORD};
  uniform sampler2DArray daluangVariantNormals;
  uniform sampler2DArray daluangVariantRoughness;
  uniform float daluangVariantCount;
  uniform float daluangVariantTurn;

  struct DaluangPatch {
    vec2 place;
    vec2 acrossStep;
    vec2 downStep;
    mat2 turn;
    float layer;
  };

  DaluangPatch daluangFirstPatch;
  DaluangPatch daluangSecondPatch;
  DaluangPatch daluangThirdPatch;
  vec3 daluangCornerWeight;
  vec3 daluangBlend;

  vec3 daluangPatchRandom(vec2 corner) {
    vec3 seed = fract(corner.xyx * vec3(0.1031, 0.1030, 0.0973));
    seed += dot(seed, seed.yxz + 33.33);
    return fract((seed.xxy + seed.yzz) * seed.zyx);
  }

  DaluangPatch daluangPlacePatch(vec2 corner, vec2 place, vec2 acrossStep, vec2 downStep) {
    vec3 random = daluangPatchRandom(corner);
    float angle = random.z * 6.2831853 * daluangVariantTurn;
    mat2 turn = mat2(cos(angle), sin(angle), -sin(angle), cos(angle));
    float layer = floor(fract(random.x * 7.13 + random.y * 3.71) * daluangVariantCount);
    return DaluangPatch(turn * place + random.xy * 17.0, turn * acrossStep, turn * downStep, turn, layer);
  }

  /* The triangle around this point on a skewed grid, its three corners and how near each one is. */
  void daluangPreparePatches(vec2 place) {
    vec2 acrossStep = dFdx(place);
    vec2 downStep = dFdy(place);
    vec2 grid = place * 2.0;
    vec2 skewed = vec2(grid.x, -0.57735027 * grid.x + 1.15470054 * grid.y);
    vec2 base = floor(skewed);
    vec2 within = fract(skewed);
    float rest = 1.0 - within.x - within.y;
    bool lower = rest > 0.0;
    daluangCornerWeight = lower ? vec3(rest, within.y, within.x) : vec3(-rest, 1.0 - within.y, 1.0 - within.x);
    vec2 first = lower ? base : base + vec2(1.0, 1.0);
    vec2 second = lower ? base + vec2(0.0, 1.0) : base + vec2(1.0, 0.0);
    vec2 third = lower ? base + vec2(1.0, 0.0) : base + vec2(0.0, 1.0);
    daluangFirstPatch = daluangPlacePatch(first, place, acrossStep, downStep);
    daluangSecondPatch = daluangPlacePatch(second, place, acrossStep, downStep);
    daluangThirdPatch = daluangPlacePatch(third, place, acrossStep, downStep);
  }

  vec4 daluangSample(sampler2DArray maps, DaluangPatch piece) {
    /* With the flat wash on, each variant is read as if from further away: its fine detail blurs into broad areas.
       With the foundation on, from so far that only its average colour is left. */
    float blur = 1.0 + daluangFlatWash * 5.0 + daluangFoundation * 4000.0;
    return textureGrad(maps, vec3(piece.place, piece.layer), piece.acrossStep * blur, piece.downStep * blur);
  }

  vec4 daluangVariantColour(vec2 place) {
    daluangPreparePatches(place);
    vec4 first = daluangSample(${VARIANT_KEYWORD}, daluangFirstPatch);
    vec4 second = daluangSample(${VARIANT_KEYWORD}, daluangSecondPatch);
    vec4 third = daluangSample(${VARIANT_KEYWORD}, daluangThirdPatch);
    vec3 luminance = vec3(0.299, 0.587, 0.114);
    vec3 height = vec3(dot(first.rgb, luminance), dot(second.rgb, luminance), dot(third.rgb, luminance));
    vec3 leaning = pow(daluangCornerWeight * (0.35 + height), vec3(6.0));
    daluangBlend = leaning / max(dot(leaning, vec3(1.0)), 1e-5);
    return first * daluangBlend.x + second * daluangBlend.y + third * daluangBlend.z;
  }

  vec4 daluangVariantTexel(sampler2DArray maps) {
    return daluangSample(maps, daluangFirstPatch) * daluangBlend.x
      + daluangSample(maps, daluangSecondPatch) * daluangBlend.y
      + daluangSample(maps, daluangThirdPatch) * daluangBlend.z;
  }

  /* A turned patch turns its slopes too: the normal is turned back into the surface's own directions. */
  vec3 daluangTurnedNormal(DaluangPatch piece) {
    vec3 normal = daluangSample(daluangVariantNormals, piece).xyz * 2.0 - 1.0;
    return vec3(transpose(piece.turn) * normal.xy, normal.z);
  }

  vec3 daluangVariantNormal() {
    vec3 blended = daluangTurnedNormal(daluangFirstPatch) * daluangBlend.x
      + daluangTurnedNormal(daluangSecondPatch) * daluangBlend.y
      + daluangTurnedNormal(daluangThirdPatch) * daluangBlend.z;
    return normalize(blended) * 0.5 + 0.5;
  }
`;

const SINGLE_COLOUR = "texture2D( map, vMapUv )";
const SINGLE_ROUGHNESS = "texture2D( roughnessMap, vRoughnessMapUv )";
const SINGLE_NORMAL = "vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz";
const SINGLE_GLOW = "texture2D( emissiveMap, vEmissiveMapUv )";

/** Where the scattered variants replace three's single texture lookups, keeping the rest of its material. */
export const VARIANT_PATCHES = {
  [VARIANT_KEYWORD]: {
    "#include <map_fragment>": replace(ShaderChunk.map_fragment, SINGLE_COLOUR, "daluangVariantColour( vMapUv )"),
    "#include <roughnessmap_fragment>": replace(
      ShaderChunk.roughnessmap_fragment,
      SINGLE_ROUGHNESS,
      "daluangVariantTexel( daluangVariantRoughness )"
    ),
    "#include <normal_fragment_maps>": replace(
      ShaderChunk.normal_fragment_maps,
      SINGLE_NORMAL,
      "vec3 mapN = daluangVariantNormal()"
    ),
    "#include <emissivemap_fragment>": replace(ShaderChunk.emissivemap_fragment, SINGLE_GLOW, "sampledDiffuseColor"),
  },
};
