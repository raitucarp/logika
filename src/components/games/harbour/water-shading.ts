import { WATER_ORNAMENT_FUNCTIONS } from "./water-ornament";

/**
 * The harbour's water, painted: a nila wash that breathes with small waves, pale ink ripple strokes that drift and fade
 * as a hand would add them, and at night a broken streak of moonlight and the warm glints of lanterns. The waves are a
 * few millimetres tall; their slope, exaggerated, is what makes the light on the water shift.
 */

/** Lifts the surface by the waves and tilts its normal with them; the world position feeds the strokes and the ink. */
export const WATER_VERTEX_SHADER = /* glsl */ `
  uniform float waterTime;
  varying vec3 vWaterWorld;
  varying vec3 vDaluangWorld;

  const float WAVE_HEIGHT = 0.006;
  const float SLOPE_SHOWN = 3.5;

  void main() {
    vec3 world = (modelMatrix * vec4(position, 1.0)).xyz;
    float firstPhase = world.x * 2.1 + world.z * 0.6 + waterTime * 1.3;
    float secondPhase = world.z * 3.3 - world.x * 0.8 - waterTime * 1.7;
    float height = WAVE_HEIGHT * (sin(firstPhase) + 0.6 * sin(secondPhase));
    float slopeAcross = WAVE_HEIGHT * (2.1 * cos(firstPhase) - 0.48 * cos(secondPhase));
    float slopeAlong = WAVE_HEIGHT * (0.6 * cos(firstPhase) + 1.98 * cos(secondPhase));
    csm_Position = position + vec3(0.0, 0.0, height);
    csm_Normal = normalize(vec3(-slopeAcross * SLOPE_SHOWN, slopeAlong * SLOPE_SHOWN, 1.0));
    vWaterWorld = world;
    vDaluangWorld = world;
  }
`;

export const MOST_LANTERNS = 8;

export const WATER_FRAGMENT_SHADER = /* glsl */ `
  uniform float waterTime;
  uniform float nightAmount;
  uniform vec3 waterColor;
  uniform vec3 rippleColor;
  uniform vec2 moonSpot;
  uniform vec3 lanternGlints[${MOST_LANTERNS}];
  uniform int lanternCount;
  varying vec3 vWaterWorld;

  float waterHash(vec2 point) {
    return fract(sin(dot(point, vec2(127.1, 311.7))) * 43758.5453);
  }

  /* Rows of short pale dashes, level on screen, each row drifting its own way; each dash comes and goes. */
  float rippleStrokes(vec2 point, float time) {
    float across = (point.x - point.y) * 0.7071;
    float upward = (point.x + point.y) * 0.7071;
    float rowSize = 0.17;
    float row = floor(upward / rowSize);
    float inRow = fract(upward / rowSize) - 0.5;
    float rowSeed = waterHash(vec2(row, 3.1));
    float drift = time * (0.05 + 0.06 * rowSeed) * sign(rowSeed - 0.5);
    float dashLength = 0.35 + 0.3 * rowSeed;
    float along = across / dashLength + drift + rowSeed * 10.0;
    float dashSeed = waterHash(vec2(row, floor(along)));
    float inDash = fract(along);
    float isDrawn = step(0.68, dashSeed);
    float life = 0.5 + 0.5 * sin(time * 0.9 + dashSeed * 6.283);
    float taper = smoothstep(0.0, 0.25, inDash) * smoothstep(1.0, 0.6, inDash);
    float wobble = sin(across * 9.0 + time * 1.1 + dashSeed * 5.0) * 0.03;
    float line = 1.0 - smoothstep(0.035, 0.07, abs(inRow + wobble));
    return isDrawn * life * taper * line;
  }

  ${WATER_ORNAMENT_FUNCTIONS}

  /* A reflection drawn toward the viewer: long on screen, narrow, broken into shimmering bands. */
  float reflectionStreak(vec2 point, vec2 centre, float length, float width, float time) {
    vec2 offset = point - centre;
    float toViewer = (offset.x + offset.y) * 0.7071;
    float sideways = (offset.x - offset.y) * 0.7071;
    float body = exp(-pow(toViewer / length, 2.0)) * exp(-pow(sideways / width, 2.0));
    float bands = smoothstep(0.2, 0.8, 0.5 + 0.5 * sin(toViewer * 28.0 + time * 1.6 + sideways * 4.0));
    float shimmer = 0.6 + 0.4 * sin(toViewer * 22.0 - time * 2.0 + sin(sideways * 15.0 + time));
    return body * shimmer * mix(0.35, 1.0, bands);
  }

  void main() {
    vec2 point = vWaterWorld.xz;
    float strokes = rippleStrokes(point, waterTime);
    vec3 ripple = mix(rippleColor, vec3(0.55, 0.62, 0.85), nightAmount);
    vec3 colour = mix(waterColor, ripple, strokes * mix(0.82, 0.4, nightAmount));
    colour = mix(colour, ornamentedWater(point, waterTime, waterColor, ripple), waterOrnament);
    /* Fondasi at night: deep nila water whose ornament waves stay as lighter nila lines. */
    float waterLight = dot(colour, vec3(0.2126, 0.7152, 0.0722));
    vec3 nilaWater = vec3(0.0103, 0.0497, 0.0685) * (0.8 + 2.5 * waterLight);
    colour = mix(colour, nilaWater, nightAmount * waterOrnament);
    csm_DiffuseColor = vec4(colour, 1.0);
    float moonStreak = reflectionStreak(point, moonSpot, 1.1, 0.24, waterTime);
    vec3 glow = vec3(0.62, 0.7, 0.95) * moonStreak * 0.8;
    /* The print's reflections: broken bands in two flat steps, paper for the moon and oker for the lanterns. */
    /* The print's moon path: dashes of paper at two thirds, each row its own length and sway, shorter, narrower and
       further apart toward the viewer, some rows left out. */
    vec2 fromMoon = point - moonSpot;
    float towardViewer = (fromMoon.x + fromMoon.y) * 0.7071;
    float down = clamp((towardViewer + 0.5) / 1.7, 0.0, 1.0);
    float rowSize = mix(0.08, 0.14, down);
    float moonRow = floor(towardViewer / rowSize);
    float rowSeed = waterHash(vec2(moonRow, 7.3));
    float sway = (rowSeed - 0.5) * 0.14 + sin(moonRow * 3.1 + waterTime * 0.8) * 0.03;
    float halfLength = mix(0.3, 0.05, down) * (0.5 + rowSeed);
    float rowDrawn = step(fract(towardViewer / rowSize), 0.3 + 0.25 * waterHash(vec2(moonRow, 1.7))) * step(0.22, rowSeed);
    float inPath = step(-0.5, towardViewer) * step(towardViewer, 1.2);
    float moonDash = step(abs((fromMoon.x - fromMoon.y) * 0.7071 - sway), halfLength) * rowDrawn * inPath;
    vec3 printedGlow = vec3(0.7, 0.66, 0.52) * 0.65 * moonDash;
    for (int index = 0; index < ${MOST_LANTERNS}; index++) {
      if (index >= lanternCount) break;
      vec3 lantern = lanternGlints[index];
      float streak = reflectionStreak(point, lantern.xz, 0.16 + lantern.y * 0.22, 0.05, waterTime + float(index));
      glow += vec3(1.0, 0.6, 0.26) * streak * 1.4;
      /* The printed glint is cut wider than the light one, or its steps would vanish into a hairline. */
      float wideStreak = reflectionStreak(point, lantern.xz, 0.4 + lantern.y * 0.3, 0.22, waterTime + float(index));
      printedGlow += vec3(0.58, 0.28, 0.03) * step(0.18, wideStreak) * 0.9;
    }
    csm_Emissive = mix(glow, printedGlow, waterOrnament) * nightAmount;
  }
`;
