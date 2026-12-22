import { Uniform } from "three";

/**
 * Tepi kertas: the world does not end at a cut slab but dissolves into the paper it is drawn on. Past a ragged line the
 * surface is not drawn at all, so the page shows through; just inside it the ink bleeds into a nila tide line, as wet
 * ink spreads into bark paper. One uniform, shared by every inked surface, switches it on without recompiling.
 */
export const PAPER_EDGE_UNIFORM = new Uniform(0);

/** How far the world has seeped into the page, from 0 (bare paper) to 1 (all of it); see InkSeep. */
export const INK_SEEP_UNIFORM = new Uniform(1);

/** Metres the seeping front travels at full spread: past every corner of the page, so it leaves no trace. */
const SEEP_REACH = 7;

/** Half the width of the square of world the edge frames, in metres. Nothing below the ground is drawn. */
export const PAPER_EDGE_REACH = 3.5;

export const PAPER_EDGE_FUNCTIONS = /* glsl */ `
  uniform float daluangPaperEdge;
  uniform float daluangSeep;

  float daluangEdgeNoise(vec2 place) {
    vec2 cell = floor(place);
    vec2 within = fract(place);
    vec2 smoothed = within * within * (3.0 - 2.0 * within);
    float corner = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
    float across = fract(sin(dot(cell + vec2(1.0, 0.0), vec2(12.9898, 78.233))) * 43758.5453);
    float up = fract(sin(dot(cell + vec2(0.0, 1.0), vec2(12.9898, 78.233))) * 43758.5453);
    float both = fract(sin(dot(cell + vec2(1.0, 1.0), vec2(12.9898, 78.233))) * 43758.5453);
    return mix(mix(corner, across, smoothed.x), mix(up, both, smoothed.x), smoothed.y);
  }

  /* How far inside the ragged edge a point lies, in metres: negative past it. Only the ground tears: what stands on
     it, walls and roofs, is drawn whole. */
  float daluangInsideEdge(vec3 world) {
    /* While the ink seeps in, everything, standing or lying, waits behind a ragged front spreading from the middle. */
    float front = daluangSeep * ${SEEP_REACH.toFixed(1)} - length(world.xz) - daluangEdgeNoise(world.xz * 2.3) * 0.6;
    if (world.y > 0.1) return min(1.0, front);
    /* Nothing under the ground is drawn: the world is as thin as the paper it is drawn on. */
    if (world.y < -0.02) return -1.0;
    vec2 place = world.xz;
    float torn = daluangEdgeNoise(place * 1.3) * 0.55 + daluangEdgeNoise(place * 4.1) * 0.25;
    float reach = ${PAPER_EDGE_REACH.toFixed(2)} - 0.2 - torn;
    return min(reach - max(abs(place.x), abs(place.y)), front);
  }
`;

/** Past the edge nothing is drawn; three runs this before any lighting. */
export const PAPER_EDGE_CLIP = /* glsl */ `
  if (daluangPaperEdge > 0.5 && daluangInsideEdge(vDaluangWorld) < 0.0) discard;
`;

/** The tide line: a band of nila just inside the edge, strongest at the edge itself. */
export const PAPER_EDGE_BLEED = /* glsl */ `
  float daluangBleed = daluangPaperEdge * (1.0 - smoothstep(0.0, 0.5, daluangInsideEdge(vDaluangWorld)));
  gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.03, 0.09, 0.12), daluangBleed * 0.85);
`;
