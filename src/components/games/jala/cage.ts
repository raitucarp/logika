import * as THREE from "three";
import { flatMap, forEach, map, max, min, range } from "lodash-es";
import { makeRisoMaterial, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { POST_INK, SPAN_INK } from "./axes";
import { fill } from "./notation";
import { textSprite } from "./sprites";
import { toScreen, type Layout } from "./layout";
import type { Labels, Spec } from "./types";

/**
 * Layered bay (triples): each deeper layer is a hanging cage (keramba) with
 * its own post and span labels, tied to the surface by corner rods. A depth
 * gauge on the island names every layer: the third coordinate. When text
 * grows, the depth tags slide right until they clear the span signs.
 */

const placed = <T extends THREE.Object3D>(obj: T, x: number, y: number, z: number) => {
  obj.position.set(x, y, z);
  return obj;
};

export function buildCage(spec: Spec, layout: Layout, labels: Labels, palette: GamePalette) {
  const { rows, cols, layers, layerY } = layout;
  const group = new THREE.Group();
  const water = makeWaterMaterial(palette.nila, palette.water, 0.55);
  const wood = makeRisoMaterial({ color: "#7a5236", halftone: 0.3 });
  const depth = -layerY(layers - 1);
  const edge = (text: string, border: string) => textSprite(text, { color: palette.ink, background: palette.paper, border, size: 0.26 });
  const tag = (text: string, size: number) =>
    textSprite(text, { color: palette.paper, background: palette.gold, border: palette.ink, size });

  forEach(range(1, layers), (k) => {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(cols + 0.3, 0.08, rows + 0.3), water);
    slab.position.set((cols - 1) / 2, layerY(k) - 0.06, (rows - 1) / 2);
    slab.renderOrder = 1;
    group.add(slab);
  });
  const rodGeo = new THREE.CylinderGeometry(0.03, 0.03, depth + 0.1, 6);
  const corners: [number, number][] = [[-0.65, -0.65], [cols - 0.35, -0.65], [-0.65, rows - 0.35], [cols - 0.35, rows - 0.35]];
  forEach(corners, ([x, z]) => group.add(placed(new THREE.Mesh(rodGeo, wood), x, -depth / 2 - 0.05, z)));

  const edges = flatMap(range(1, layers), (k) => [
    ...map(range(rows), (i) => placed(edge(spec.axes[0][i], POST_INK), -0.72, layerY(k) + 0.32, i)),
    ...map(range(cols), (j) => placed(edge(spec.axes[1][j], SPAN_INK), j, layerY(k) + 0.32, -0.75)),
  ]);

  const gauge = { x: cols + 0.4, z: -1.4 };
  group.add(placed(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, depth + 1.2, 8), wood)), gauge.x, -depth / 2 - 0.2, gauge.z));
  const depthTags = map(range(layers), (k) => placed(tag(fill(labels.layerSign, { v: spec.axes[2][k] }), 0.28), gauge.x, layerY(k) + 0.2, gauge.z));
  const caption = placed(tag(fill(labels.layersSign, { name: spec.names[2] ?? "" }), 0.26), gauge.x, -depth - 0.75, gauge.z);

  const sprites = [...edges, ...depthTags, caption];
  forEach(sprites, (s) => group.add(s));

  const gaugeSigns = [...depthTags, caption];
  const homes = map(gaugeSigns, (s) => s.position.clone());
  const sxOf = (s: THREE.Sprite) => toScreen(s.position.x, s.position.y, s.position.z).sx;
  /** On the gauge, slid right until clear of the layer edges and of `signs` (hover-grown up to 1.35×). */
  const placeTags = (signs: THREE.Sprite[]) => {
    forEach(gaugeSigns, (s, i) => s.position.copy(homes[i]));
    const right = (grow: number) => (s: THREE.Sprite) => sxOf(s) + (s.scale.x * grow) / 2;
    const clear = (max([...map(edges, right(1)), ...map(signs, right(1.35))]) ?? 0) + 0.12;
    const shift = Math.max(0, clear - (min(map(depthTags, (s) => sxOf(s) - s.scale.x / 2)) ?? clear));
    const step = new THREE.Vector3(shift / Math.SQRT2, 0, -shift / Math.SQRT2);
    forEach(gaugeSigns, (s) => s.position.add(step));
  };
  return { group, sprites, placeTags };
}
