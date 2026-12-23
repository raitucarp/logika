/** Piles whose foam rings and broken reflections the water draws under the foundation. */
export const MOST_PILES = 24;

/*
 * Fondasi: the water drawn as a carved page draws it (see foundation.ts). Bands of wave curls run along the quay,
 * bending with the current, gathered in crests of two to four overlapping curls, small near the quay and larger out in
 * the channel; shallow water by the quay a lighter nila behind a wavy line; a ring of foam round every pile and its
 * reflection broken into dark bands. Everything moves ten times a second, as a drawn page moves.
 */
export const WATER_ORNAMENT_FUNCTIONS = /* glsl */ `
  uniform float waterOrnament;
  uniform float shoreZ;
  uniform vec2 pileSpots[${MOST_PILES}];
  uniform int pileCount;
  /* The moored hull's waterline: its middle, then its half length and half width. */
  uniform vec4 hullLine;

  float waterNoise(vec2 point) {
    vec2 cell = floor(point);
    vec2 within = fract(point);
    vec2 smoothed = within * within * (3.0 - 2.0 * within);
    float lower = mix(waterHash(cell), waterHash(cell + vec2(1.0, 0.0)), smoothed.x);
    float upper = mix(waterHash(cell + vec2(0.0, 1.0)), waterHash(cell + vec2(1.0)), smoothed.x);
    return mix(lower, upper, smoothed.y);
  }

  /* One curl in its own upright frame: a low tail, a crest arching over, rolling into a hook. */
  float curlDistance(vec2 upright, float radius) {
    float crest = abs(length(upright) - radius) + step(upright.y, 0.0);
    vec2 hookCentre = vec2(radius * 0.45, 0.0);
    float hookStretch = step(upright.y, 0.0) * step(hookCentre.x - 0.01, upright.x);
    float hook = abs(length(upright - hookCentre) - radius * 0.5) + (1.0 - hookStretch);
    float tail = abs(upright.y) + max(0.0, upright.x + radius) + max(0.0, -2.4 * radius - upright.x);
    return min(crest, min(hook, tail));
  }

  float waveCurls(vec2 point, float stepped) {
    float bend = (waterNoise(point * 0.35 + 3.0) - 0.5) * 0.9;
    vec2 flow = vec2(point.x + stepped * 0.05, point.y + bend);
    float rowHeight = 0.5;
    float row = floor(flow.y / rowHeight);
    float rowSeed = waterHash(vec2(row, 1.7));
    float outward = clamp((point.y - shoreZ) / 2.6, 0.0, 1.0);
    float scale = mix(0.75, 1.6, outward) * mix(0.85, 1.15, rowSeed);
    float spacing = 0.42 * scale;
    float along = flow.x / spacing + rowSeed * 7.0;
    float slot = floor(along);
    float crestGroup = step(0.7, waterNoise(vec2(slot * 0.33, row * 1.9 + floor(stepped / 4.0) * 0.21)));
    float slotSeed = waterHash(vec2(slot, row));
    vec2 within = vec2((fract(along) - 0.5) * spacing, (fract(flow.y / rowHeight) - 0.5) * rowHeight);
    within.y += (slotSeed - 0.5) * 0.06 + mod(slot, 2.0) * 0.05 * scale;
    vec2 upright = within * vec2(1.0, 1.6) / scale;
    float pixel = length(fwidth(flow)) * 0.9 / scale;
    return crestGroup * (1.0 - smoothstep(pixel, pixel * 1.6, curlDistance(upright, 0.13)));
  }

  /* Foam rings round the piles (paper), their reflections broken into dark bands toward the viewer, and the calm
     round each pile where no wave curl is drawn, so a curl never hooks onto a ring as a stray "U". */
  vec3 pileMarks(vec2 point, float stepped) {
    float pixel = length(fwidth(point)) * 0.9;
    float foam = 0.0;
    float reflection = 0.0;
    float nearest = 10.0;
    for (int index = 0; index < ${MOST_PILES}; index++) {
      if (index >= pileCount) break;
      vec2 offset = point - pileSpots[index];
      nearest = min(nearest, length(offset * vec2(1.0, 1.3)));
      float ring = abs(length(offset * vec2(1.0, 1.3)) - 0.16 - 0.02 * sin(stepped * 2.0 + float(index)));
      foam = max(foam, 1.0 - smoothstep(pixel, pixel * 1.6, ring));
      float toViewer = (offset.x + offset.y) * 0.7071;
      /* The pile mirrored as a thin upright stroke below it on screen, broken into four dashes that shorten and sway. */
      float dash = floor(toViewer / 0.22);
      float sway = sin(toViewer * 11.0 + stepped * 2.0 + float(index)) * 0.018;
      float sideways = abs((offset.x - offset.y) * 0.7071 + sway);
      float drawn = step(fract(toViewer / 0.22), 0.78 - 0.16 * dash);
      reflection = max(reflection, step(0.0, toViewer) * step(toViewer, 0.88) * step(sideways, 0.028) * drawn);
    }
    return vec3(foam, reflection, smoothstep(0.24, 0.42, nearest));
  }

  /* The ornamented water colour: two tones of nila, curls and foam in paper, reflections in deep nila. */
  vec3 ornamentedWater(vec2 point, float time, vec3 deep, vec3 ripple) {
    float stepped = floor(time * 10.0) / 10.0;
    /* Shallow water reaches past the pier's front beam, so the lighter nila shows beside the deck. */
    float shallowLine = shoreZ + 2.1 + (waterNoise(vec2(point.x * 0.8, 5.0)) - 0.5) * 0.7;
    /* Shallow water in two soft steps toward the quay, never one pale slab. */
    float shallowness = step(point.y, shallowLine) * 0.22 + step(point.y, shallowLine - 0.6) * 0.18;
    vec3 colour = mix(deep, ripple, shallowness);
    vec3 marks = pileMarks(point, stepped);
    colour = mix(colour, deep * 0.55, marks.y);
    /* Foam along the hull: a paper line just outside its waterline, broken as it laps. */
    vec2 alongHull = (point - hullLine.xy) / hullLine.zw;
    float hullPixel = length(fwidth(alongHull)) * 0.9;
    float lap = step(0.35, waterNoise(vec2(atan(alongHull.y, alongHull.x) * 3.0, stepped * 0.5)));
    float hullFoam = lap * (1.0 - smoothstep(hullPixel, hullPixel * 1.6, abs(length(alongHull) - 1.12)));
    return mix(colour, ripple, max(max(waveCurls(point, stepped) * marks.z, marks.x), hullFoam));
  }
`;
