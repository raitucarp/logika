import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import { makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { POST_INK, SPAN_INK } from "./axes";
import { buildCage } from "./cage";
import type { Layout } from "./layout";
import type { Labels, Specification } from "./types";

/**
 * The net lines of every layer: a rope from each post (first coordinate) and
 * a rope from each span (second coordinate). Crossings ⟨x, y⟩ are exactly
 * where two ropes meet; a cork float marks each one. Layered bays add the
 * hanging cages from `cage.ts`.
 */

interface Rope {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  readonly layer: number;
  readonly index: number;
}

const makeRope = (geometry: THREE.BufferGeometry, color: string) =>
  shadowed(
    new THREE.Mesh(geometry, makeRisoMaterial({ color, halftone: 0.25, emissive: color, emissiveIntensity: 0 })),
    true,
    false
  );

export function buildRopes(specification: Specification, layout: Layout, labels: Labels, palette: GamePalette) {
  const { rows, columns, layers, layerY, postX, bridgeZ } = layout;
  const group = new THREE.Group();
  const postGeometry = new THREE.BoxGeometry(columns - 0.55 - postX, 0.035, 0.035);
  const spanGeometry = new THREE.BoxGeometry(0.035, 0.035, rows - 0.55 - bridgeZ);
  const floatGeometry = new THREE.CylinderGeometry(0.075, 0.075, 0.07, 12);
  const floatMaterial = makeRisoMaterial({ color: palette.paper, halftone: 0.2 });
  const listLayerPosts = (index: number) => {
    const createPostRope = (step: number) => {
      const mesh = makeRope(postGeometry, POST_INK);
      mesh.position.set((postX + columns - 0.55) / 2, layerY(index) + 0.03, step);
      return { mesh, layer: index, index: step };
    };
    return map(range(rows), createPostRope);
  };

  const posts: Rope[] = flatMap(range(layers), listLayerPosts);
  const createSpan = (index: number) => {
    const createSpanRope = (step: number) => {
      const mesh = makeRope(spanGeometry, SPAN_INK);
      mesh.position.set(step, layerY(index) + 0.045, (bridgeZ + rows - 0.55) / 2);
      return { mesh, layer: index, index: step };
    };
    return map(range(columns), createSpanRope);
  };
  const spans: Rope[] = flatMap(range(layers), createSpan);
  const addRope = ({ mesh }: Rope) => group.add(mesh);
  forEach([...posts, ...spans], addRope);
  const addLayerCorks = (index: number) => {
    const addRowCorks = (step: number) => {
      const addCork = (slot: number) => {
        const cork = shadowed(new THREE.Mesh(floatGeometry, floatMaterial));
        cork.position.set(slot, layerY(index) + 0.05, step);
        group.add(cork);
      };
      return forEach(range(columns), addCork);
    };
    return forEach(range(rows), addRowCorks);
  };

  forEach(range(layers), addLayerCorks);

  const cage = layers > 1 ? buildCage(specification, layout, labels, palette) : null;
  if (cage) group.add(cage.group);

  /** Light up the post rope and span rope of the hovered crossing (or a whole sweep line). */
  const highlight = (post: number | null, span: number | null, layer: number | null) => {
    const highlightPostRope = (rope: Rope) => {
      const { index, mesh } = rope;
      const isOn = index === post && (layer === null || rope.layer === layer);
      mesh.material.emissiveIntensity = isOn ? 0.55 : 0;
      mesh.scale.set(1, isOn ? 2.4 : 1, isOn ? 2.4 : 1);
    };
    forEach(posts, highlightPostRope);
    const highlightSpanRope = (rope: Rope) => {
      const { index, mesh } = rope;
      const isOn = index === span && (layer === null || rope.layer === layer);
      mesh.material.emissiveIntensity = isOn ? 0.55 : 0;
      mesh.scale.set(isOn ? 2.4 : 1, isOn ? 2.4 : 1, 1);
    };
    forEach(spans, highlightSpanRope);
  };

  const placeTags = (signs: THREE.Sprite[]) => cage?.placeTags(signs);
  return { group, highlight, placeTags, sprites: cage?.sprites ?? [] };
}
