import { Color, ShaderMaterial, Uniform } from "three";
import { DALUANG_COLORS } from "./palette";

/** Lobes rising at once; each is born at the mouth, swells, curls and thins away near the top. */
export const CURL_LOBES = 4;
/** The square of picture the smoke is drawn in, in metres: its foot is the chimney's mouth. */
export const CURL_WIDTH = 2.6;
export const CURL_HEIGHT = 3.2;

const vertexShader = /* glsl */ `
  varying vec2 vPlace;
  void main() {
    vPlace = vec2((uv.x - 0.25) * ${CURL_WIDTH.toFixed(2)}, uv.y * ${CURL_HEIGHT.toFixed(2)});
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/*
 * Smoke drawn as a carved cloud scroll: round lobes joined into one field of paper, each with a spiral of ink turning
 * inside it and a crescent of oker on its shade side, the whole outlined in ink of one width on screen. The time is
 * stepped ten times a second, as a drawn page moves.
 */
const fragmentShader = /* glsl */ `
  uniform float steppedTime;
  uniform vec3 paperInk;
  uniform vec3 shadeInk;
  uniform vec3 lineInk;
  uniform vec3 moonInk;
  uniform vec3 nightPaper;
  uniform float nightAmount;
  varying vec2 vPlace;

  const float TAU = 6.2831853;

  float smoothUnion(float first, float second, float softness) {
    float blend = clamp(0.5 + 0.5 * (second - first) / softness, 0.0, 1.0);
    return mix(second, first, blend) - softness * blend * (1.0 - blend);
  }

  void main() {
    /* A short stem from the mouth, so the youngest lobes never float apart as dots. */
    vec2 stemTop = vec2(0.04, 0.75);
    vec2 stemFoot = vec2(0.0, 0.05);
    float alongStem = clamp(dot(vPlace - stemFoot, stemTop - stemFoot) / dot(stemTop - stemFoot, stemTop - stemFoot), 0.0, 1.0);
    float field = length(vPlace - mix(stemFoot, stemTop, alongStem)) - mix(0.08, 0.16, alongStem);
    float nearest = 10.0;
    vec2 nearestCentre = vec2(0.0);
    float nearestRadius = 1.0;
    float nearestTurn = 1.0;
    for (int index = 0; index < ${CURL_LOBES}; index++) {
      float lobe = float(index);
      float along = fract(steppedTime / 7.0 + lobe / ${CURL_LOBES.toFixed(1)});
      float radius = (0.2 + 0.48 * along) * min(along * 4.0 + 0.3, 1.0) * min((1.0 - along) * 3.0, 1.0);
      /* Leaning toward the open page, away from the roof, as the breeze takes it. */
      vec2 centre = vec2(0.6 * along * along + 0.07 * sin(lobe * 17.0 + along * 3.0), 0.2 + along * 2.35);
      float distanceToLobe = length(vPlace - centre) - radius;
      field = smoothUnion(field, distanceToLobe, 0.1);
      float closeness = length(vPlace - centre) / max(radius, 0.001);
      if (closeness < nearest) {
        nearest = closeness;
        nearestCentre = centre;
        nearestRadius = radius;
        nearestTurn = mod(lobe, 2.0) * 2.0 - 1.0;
      }
    }
    if (field > 0.0) discard;

    vec2 within = (vPlace - nearestCentre) / max(nearestRadius, 0.001);
    float angle = atan(within.y, within.x * nearestTurn) / TAU;
    /* About one and a half turns of a wide spiral: the curl of a carved cloud, not a tight coil. */
    float spiral = abs(fract(length(within) / 0.42 - angle + 0.5) - 0.5) * 0.42 * nearestRadius;
    float spiralWidth = fwidth(length(vPlace - nearestCentre));
    float spiralLine = step(spiral, spiralWidth * 1.1) * step(0.1, nearest) * step(nearest, 0.62);
    float outline = step(-fwidth(field) * 3.0, field);
    float shaded = step(dot(within, vec2(0.6, 0.8)), -0.3) * step(nearest, 1.05);
    vec3 colour = mix(paperInk, shadeInk, shaded);
    /* At night the smoke is moonlit: light nila, its shaded side deeper. */
    /* At night: a muted teal-nila, a little darker at the foot, melting into the night paper as it rises. */
    float risen = clamp(vPlace.y / 2.6, 0.0, 1.0);
    vec3 moonlit = mix(moonInk * 0.85, nightPaper, 0.55 * risen) * (1.0 - 0.3 * shaded);
    colour = mix(colour, moonlit, nightAmount);
    /* A thin crescent of moonlight along each lobe's edge on the moon's side, upper left. */
    float crescent = step(0.94, nearest) * step(nearest, 1.0) * step(0.35, dot(normalize(within), vec2(-0.6, 0.8)));
    colour = mix(colour, paperInk * 0.85, crescent * nightAmount);
    gl_FragColor = vec4(mix(colour, lineInk, max(outline, spiralLine)), 1.0);
  }
`;

/** One material for all the smoke of a scene; move it on with stepSmoke. */
export const createCurlSmoke = () =>
  new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      steppedTime: new Uniform(0),
      paperInk: new Uniform(new Color(DALUANG_COLORS.paper)),
      shadeInk: new Uniform(new Color(DALUANG_COLORS.paper).lerp(new Color(DALUANG_COLORS.gold), 0.45)),
      /* Moonlit smoke: a light teal-nila, the lightest of the nila families. */
      moonInk: new Uniform(new Color("#4f7476")),
      /* The night paper behind the stage, which the smoke melts into as it rises. */
      nightPaper: new Uniform(new Color("#1b2236")),
      nightAmount: new Uniform(0),
      lineInk: new Uniform(new Color(DALUANG_COLORS.ink)),
    },
  });
