import { Uniform, Vector4 } from "three";
import { times } from "lodash-es";

/**
 * Fondasi at night (L7): the same print, inked again in nila. Moonlight keeps each field's lightness and gives it the
 * hue of nila, so paper turns to a pale moonlit blue and the inks sink toward deep nila; round each lantern a pool of
 * the day's own colours, warmed with oker, comes back in two hard steps. Dark mode is night, as for every stage.
 */
export const MOST_LANTERNS = 8;
/** 0 at noon, 1 at full night: the page's dark mode, faded through dusk. */
export const NIGHT_UNIFORM = new Uniform(0);
const unusedLantern = () => new Vector4(0, -100, 0, 0.001);
/** Each lantern's place in the world and the reach of its pool, in metres. */
export const LANTERN_UNIFORM = new Uniform(times(MOST_LANTERNS, unusedLantern));
export const LANTERN_COUNT_UNIFORM = new Uniform(0);

export const NIGHT_FUNCTIONS = /* glsl */ `
  uniform float daluangNight;
  uniform vec4 daluangLanterns[${MOST_LANTERNS}];
  uniform int daluangLanternCount;
`;

/** After the day's three steps: moonlight in nila, and the lantern pools in oker-warmed day colours. */
export const FOUNDATION_NIGHT = /* glsl */ `
  if (daluangFoundation > 0.5 && daluangNight > 0.0) {
    vec3 daySeen = daluangSeen(outgoingLight);
    float dayLight = daluangLightness(outgoingLight);
    /* Moonlight: the deep nila of the illustrations, lighter only a little on lighter fields, a trace of day hue. */
    vec3 moonSeen = mix(daluangSeen(daluangNilaFamily[1]) * (0.5 + 0.45 * dayLight), daySeen * 0.5, 0.1);
    vec3 nightNormal = inverseTransformDirection(normal, viewMatrix);
    /* The moon's edge: faces turned to it, and a rim where a round form (a person, a jar, a post) turns away from
       the eye, catch a little paper, so silhouettes read without lifting the whole scene. */
    float towardMoon = dot(nightNormal, normalize(daluangSunDirection));
    float grazing = smoothstep(0.62, 0.86, 1.0 - abs(dot(normal, normalize(vViewPosition))));
    float moonEdge = max(step(0.25, towardMoon) * step(nightNormal.y, 0.8) * 0.2, grazing * step(0.0, towardMoon) * 0.45);
    moonSeen = mix(moonSeen, daluangSeen(daluangFoundationInks[0]) * 0.62, moonEdge);
    /* Water takes no pool: it shows the lanterns as glints of its own (water-shading.ts). */
    vec3 nilaSeen = daluangSeen(daluangFoundationInks[3]);
    /* Judged on the surface's own colour, not its lit one: a cyan lamp must not turn the ground into water. */
    vec3 ownSeen = daluangSeen(diffuseColor.rgb);
    float isWater = step(0.9, dot(normalize(ownSeen - daluangLightness(diffuseColor.rgb)), normalize(nilaSeen - daluangLightness(daluangFoundationInks[3]))));
    /* A wall's pool is smaller than the ground's, so the corners of a wall stay dark nila. */
    float wallShare = mix(0.55, 1.0, step(0.7, abs(nightNormal.y)));
    float lanternLight = 0.0;
    float fire = 0.0;
    for (int index = 0; index < ${MOST_LANTERNS}; index++) {
      if (index >= daluangLanternCount) break;
      vec4 lantern = daluangLanterns[index];
      vec3 toLantern = lantern.xyz - vDaluangWorld;
      /* Only a face turned to the lantern catches it: light falls on walls too, but never round a corner. */
      float facing = smoothstep(0.0, 0.35, dot(nightNormal, normalize(toLantern)));
      float light = (1.0 - length(toLantern) / (abs(lantern.w) * wallShare)) * facing;
      /* A fire (reach given negative) tints its pool soga; a lantern, oker-gold. */
      fire = light > lanternLight ? step(lantern.w, 0.0) : fire;
      lanternLight = max(lanternLight, light);
    }
    vec3 poolInk = daluangSeen(mix(daluangFoundationInks[2], daluangFoundationInks[1], 0.45 * fire));
    /* A pool's heart is a light oker, never paper: the day's colour sunk into the lantern's ink. */
    vec3 warmSeen = mix(daySeen * 0.78, poolInk, 0.4);
    /* Three hard bands that fade outward, as a printer lays them; the outer edges frayed by the paper's drift. */
    float fray = daluangGlazeDrift(vDaluangWorld.xz * 9.0 + vDaluangWorld.y * 7.0) * 0.12;
    float pool = step(0.1 + fray, lanternLight) * 0.18 + step(0.3 + fray, lanternLight) * 0.3 + step(0.52, lanternLight) * 0.35;
    vec3 nightSeen = mix(moonSeen, warmSeen, pool * (1.0 - isWater));
    /* What gives its own light (embers, bulbs, glints on the water) keeps it: the moon recolours only what it lights.
       Only a true light: the faint glow that marks an accent cloth by day goes out at night. */
    float ownLight = smoothstep(0.2, 0.35, max(totalEmissiveRadiance.r, max(totalEmissiveRadiance.g, totalEmissiveRadiance.b)));
    outgoingLight = mix(outgoingLight, nightSeen * nightSeen + totalEmissiveRadiance * ownLight, daluangNight);
  }
`;
