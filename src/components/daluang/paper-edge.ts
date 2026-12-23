import { Uniform, type Texture } from "three";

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

/**
 * Fondasi: the edge follows the footprint of everything in the world, water and boats too, seen from above
 * (PaperFootprint.tsx). Half the width of the square of world the footprint covers, in metres.
 */
export const FOOTPRINT_REACH = 8;
/** The footprint seen from above; empty until it is first drawn. */
export const FOOTPRINT_UNIFORM = new Uniform<Texture | null>(null);
/** 1 once a footprint is drawn and the foundation is on; the square edge serves otherwise. */
export const FOOTPRINT_ON_UNIFORM = new Uniform(0);
/** The lowest height of the world: what lies below it (the cut face of a slab) is not drawn. A sea sits above it. */
export const WORLD_FLOOR_UNIFORM = new Uniform(-0.02);

export const PAPER_EDGE_FUNCTIONS = /* glsl */ `
  uniform float daluangPaperEdge;
  uniform float daluangSeep;
  uniform sampler2D daluangFootprint;
  uniform float daluangFootprintOn;
  uniform float daluangFloor;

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
    if (world.y < daluangFloor) return -1.0;
    vec2 place = world.xz;
    float torn = daluangEdgeNoise(place * 1.3) * 0.55 + daluangEdgeNoise(place * 4.1) * 0.25;
    if (daluangFootprintOn > 0.5) {
      /* Read from a coarse picture of the footprint, blurred about a metre, and torn well inside the world's own edge:
         no straight side or corner of a slab survives. */
      vec2 footprintPlace = vec2(0.5 + place.x / ${(2 * FOOTPRINT_REACH).toFixed(1)}, 0.5 - place.y / ${(2 * FOOTPRINT_REACH).toFixed(1)});
      float covered = textureLod(daluangFootprint, footprintPlace, 3.5).r;
      return min((covered - 0.6 - (torn - 0.4) * 0.6) * 3.0, front);
    }
    float reach = ${PAPER_EDGE_REACH.toFixed(2)} - 0.2 - torn;
    return min(reach - max(abs(place.x), abs(place.y)), front);
  }
`;

/** Past the edge nothing is drawn; three runs this before any lighting. */
export const PAPER_EDGE_CLIP = /* glsl */ `
  if (daluangPaperEdge > 0.5 && daluangInsideEdge(vDaluangWorld) < 0.0) discard;
`;

/**
 * The tide line: a band of nila just inside the edge, strongest at the edge itself. Under the foundation the edge
 * instead thins into the paper, a brush running dry: no tide line, and no ink outline, as the line pass inks only what
 * is drawn more than half.
 */
export const PAPER_EDGE_BLEED = /* glsl */ `
  float daluangInside = daluangInsideEdge(vDaluangWorld);
  float daluangBleed = daluangPaperEdge * (1.0 - smoothstep(0.0, 0.5, daluangInside)) * (1.0 - daluangFoundation);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.03, 0.09, 0.12), daluangBleed * 0.85);
  if (daluangFoundation > 0.5 && daluangPaperEdge > 0.5) {
    float daluangDry = daluangEdgeNoise(vDaluangWorld.xz * vec2(9.0, 2.2)) * 0.35;
    gl_FragColor.a *= smoothstep(0.0, 0.9, daluangInside - daluangDry * (1.0 - daluangInside));
  }
`;
