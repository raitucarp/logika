import * as THREE from "three";
import { constant, map } from "lodash-es";
import { match } from "ts-pattern";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { ReachShape } from "./types";
import type { Tile } from "./board-tiles";

/** Colour + outline polygon per spring, so springs differ by shape as well as hue. */
export const SPRING_STYLES = [
  { color: "#2f7fa8", sides: 40, turn: 0 },
  { color: "#c4702f", sides: 4, turn: Math.PI / 4 },
  { color: "#6f9a2e", sides: 3, turn: Math.PI / 2 },
  { color: "#8a4fa3", sides: 6, turn: 0 },
  { color: "#1f8f84", sides: 5, turn: Math.PI / 2 },
] as const;

export type SpringStyle = (typeof SPRING_STYLES)[number];

export const styleAt = (index: number): SpringStyle => SPRING_STYLES[index % SPRING_STYLES.length];

const shapeCode = (shape: ReachShape) =>
  match(shape).with("diamond", constant(0)).with("square", constant(1)).with("cross", constant(2)).exhaustive();

interface Time {
  readonly value: number;
}

/**
 * Spreading irrigation water: animated ripples like the engine's water, but
 * clipped tile by tile around the spring so `uRadius` makes it flow outward.
 */
export function makeFlowMaterial(color: string, shallow: string, origin: Tile, shape: ReachShape, time: Time) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: time,
      uDeep: { value: new THREE.Color(color) },
      uShallow: { value: new THREE.Color(shallow) },
      uOrigin: { value: new THREE.Vector2(origin[0], origin[1]) },
      uRadius: { value: -0.5 },
      uShape: { value: shapeCode(shape) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorld = world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uDeep;
      uniform vec3 uShallow;
      uniform vec2 uOrigin;
      uniform float uRadius;
      uniform float uShape;
      varying vec3 vWorld;
      void main() {
        vec2 d = abs(floor(vWorld.xz + 0.5) - uOrigin);
        float dist = uShape < 0.5 ? d.x + d.y : max(d.x, d.y);
        if (dist > uRadius) discard;
        vec2 p = vWorld.xz;
        float w = sin(p.x * 3.1 + uTime * 1.6) * 0.5 + sin(p.y * 3.7 - uTime * 1.2) * 0.5;
        float crest = smoothstep(0.6, 0.95, w * 0.5 + 0.5);
        float front = 1.0 - smoothstep(0.0, 0.6, uRadius - dist);
        vec3 col = mix(uDeep, uShallow, 0.3 + 0.25 * w);
        col = mix(col, vec3(0.97, 0.94, 0.86), crest * 0.3 + front * 0.35);
        float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
        col += (grain - 0.5) * 0.04;
        gl_FragColor = vec4(col, 0.62);
      }
    `,
  });
}

type TopY = (tile: Tile) => number;

const disposePlaneGeometry = (planeGeometry: THREE.PlaneGeometry) => planeGeometry.dispose();

/** One merged sheet of water quads covering `tiles` (lifted per spring so overlaps layer). */
export function waterSheet(tiles: Tile[], topY: TopY, lift: number) {
  const createWaterQuad = ([x, z]: Tile) => {
    const planeGeometry = new THREE.PlaneGeometry(0.9, 0.9);
    planeGeometry.rotateX(-Math.PI / 2);
    planeGeometry.translate(x, topY([x, z]) + lift, z);
    return planeGeometry;
  };
  const parts = map(tiles, createWaterQuad);
  const merged = parts.length > 0 ? mergeGeometries(parts) : new THREE.BufferGeometry();
  parts.forEach(disposePlaneGeometry);
  return merged;
}

const disposeRingGeometry = (ringGeometry: THREE.RingGeometry) => ringGeometry.dispose();

/** Merged polygon outlines (circle, square, triangle…) marking a spring's reach. */
export function reachRings(tiles: Tile[], topY: TopY, style: SpringStyle, radius: number, lift: number) {
  const createReachRing = ([x, z]: Tile) => {
    const ringGeometry = new THREE.RingGeometry(Math.max(0.04, radius - 0.055), radius, style.sides, 1, style.turn);
    ringGeometry.rotateX(-Math.PI / 2);
    ringGeometry.translate(x, topY([x, z]) + lift, z);
    return ringGeometry;
  };
  const parts = map(tiles, createReachRing);
  const merged = parts.length > 0 ? mergeGeometries(parts) : new THREE.BufferGeometry();
  parts.forEach(disposeRingGeometry);
  return merged;
}

/** Outline size for the i-th spring: nested so overlapping reaches stay readable. */
export const ringRadius = (index: number) => Math.max(0.12, 0.44 - index * 0.065);
