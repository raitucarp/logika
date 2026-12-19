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
  const { nila, ink, paper, gold } = palette;
  const { layerSign, layersSign } = labels;
  const { axes, names } = spec;
  const { rows, cols, layers, layerY } = layout;
  const group = new THREE.Group();
  const water = makeWaterMaterial(nila, palette.water, 0.55);
  const wood = makeRisoMaterial({ color: "#7a5236", halftone: 0.3 });
  const depth = -layerY(layers - 1);
  const edge = (text: string, border: string) => textSprite(text, { color: ink, background: paper, border, size: 0.26 });
  const tag = (text: string, size: number) =>
    textSprite(text, { color: paper, background: gold, border: ink, size });

  forEach(range(1, layers), (index) => {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(cols + 0.3, 0.08, rows + 0.3), water);
    slab.position.set((cols - 1) / 2, layerY(index) - 0.06, (rows - 1) / 2);
    slab.renderOrder = 1;
    group.add(slab);
  });
  const rodGeo = new THREE.CylinderGeometry(0.03, 0.03, depth + 0.1, 6);
  const corners: [number, number][] = [[-0.65, -0.65], [cols - 0.35, -0.65], [-0.65, rows - 0.35], [cols - 0.35, rows - 0.35]];
  forEach(corners, ([x, z]) => group.add(placed(new THREE.Mesh(rodGeo, wood), x, -depth / 2 - 0.05, z)));

  const edges = flatMap(range(1, layers), (index) => [
    ...map(range(rows), (step) => placed(edge(axes[0][step], POST_INK), -0.72, layerY(index) + 0.32, step)),
    ...map(range(cols), (step) => placed(edge(axes[1][step], SPAN_INK), step, layerY(index) + 0.32, -0.75)),
  ]);

  const gauge = { x: cols + 0.4, z: -1.4 };
  group.add(placed(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, depth + 1.2, 8), wood)), gauge.x, -depth / 2 - 0.2, gauge.z));
  const depthTags = map(range(layers), (index) => placed(tag(fill(layerSign, { v: axes[2][index] }), 0.28), gauge.x, layerY(index) + 0.2, gauge.z));
  const caption = placed(tag(fill(layersSign, { name: names[2] ?? "" }), 0.26), gauge.x, -depth - 0.75, gauge.z);

  const sprites = [...edges, ...depthTags, caption];
  forEach(sprites, (sprite) => group.add(sprite));

  const gaugeSigns = [...depthTags, caption];
  const homes = map(gaugeSigns, ({ position }) => position.clone());
  const sxOf = ({ position }: THREE.Sprite) => toScreen(position.x, position.y, position.z).sx;
  /** On the gauge, slid right until clear of the layer edges and of `signs` (hover-grown up to 1.35×). */
  const placeTags = (signs: THREE.Sprite[]) => {
    forEach(gaugeSigns, ({ position }, index) => position.copy(homes[index]));
    const right = (grow: number) => (sprite: THREE.Sprite) => sxOf(sprite) + (sprite.scale.x * grow) / 2;
    const clear = (max([...map(edges, right(1)), ...map(signs, right(1.35))]) ?? 0) + 0.12;
    const shift = Math.max(0, clear - (min(map(depthTags, (depthTag) => sxOf(depthTag) - depthTag.scale.x / 2)) ?? clear));
    const step = new THREE.Vector3(shift / Math.SQRT2, 0, -shift / Math.SQRT2);
    forEach(gaugeSigns, ({ position }) => position.add(step));
  };
  return { group, sprites, placeTags };
}
