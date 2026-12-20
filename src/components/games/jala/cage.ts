import * as THREE from "three";
import { flatMap, forEach, map, max, min, range } from "lodash-es";
import { makeRisoMaterial, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { POST_INK, SPAN_INK } from "./axes";
import { fill } from "./notation";
import { textSprite } from "./sprites";
import { toScreen, type Layout } from "./layout";
import type { Labels, Specification } from "./types";

/**
 * Layered bay (triples): each deeper layer is a hanging cage (keramba) with
 * its own post and span labels, tied to the surface by corner rods. A depth
 * gauge on the island names every layer: the third coordinate. When text
 * grows, the depth tags slide right until they clear the span signs.
 */

const placed = <Value extends THREE.Object3D>(object: Value, x: number, y: number, z: number) => {
  object.position.set(x, y, z);
  return object;
};

const createHome = ({ position }: THREE.Sprite) => position.clone();

export function buildCage(specification: Specification, layout: Layout, labels: Labels, palette: GamePalette) {
  const { nila, ink, paper, gold } = palette;
  const { layerSign, layersSign } = labels;
  const { axes, names } = specification;
  const { rows, columns, layers, layerY } = layout;
  const group = new THREE.Group();
  const water = makeWaterMaterial(nila, palette.water, 0.55);
  const wood = makeRisoMaterial({ color: "#7a5236", halftone: 0.3 });
  const depth = -layerY(layers - 1);
  const edge = (text: string, border: string) =>
    textSprite(text, { color: ink, background: paper, border, size: 0.26 });
  const tag = (text: string, size: number) => textSprite(text, { color: paper, background: gold, border: ink, size });
  const addWaterSlab = (index: number) => {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(columns + 0.3, 0.08, rows + 0.3), water);
    slab.position.set((columns - 1) / 2, layerY(index) - 0.06, (rows - 1) / 2);
    slab.renderOrder = 1;
    group.add(slab);
  };

  forEach(range(1, layers), addWaterSlab);
  const rodGeometry = new THREE.CylinderGeometry(0.03, 0.03, depth + 0.1, 6);
  const corners: [number, number][] = [
    [-0.65, -0.65],
    [columns - 0.35, -0.65],
    [-0.65, rows - 0.35],
    [columns - 0.35, rows - 0.35],
  ];
  const addCorner = ([x, z]: [number, number]) =>
    group.add(placed(new THREE.Mesh(rodGeometry, wood), x, -depth / 2 - 0.05, z));
  forEach(corners, addCorner);
  const createEdge = (index: number) => {
    const createPostLabel = (step: number) => placed(edge(axes[0][step], POST_INK), -0.72, layerY(index) + 0.32, step);
    const createSpanLabel = (step: number) => placed(edge(axes[1][step], SPAN_INK), step, layerY(index) + 0.32, -0.75);
    return [...map(range(rows), createPostLabel), ...map(range(columns), createSpanLabel)];
  };

  const edges = flatMap(range(1, layers), createEdge);

  const gauge = { x: columns + 0.4, z: -1.4 };
  group.add(
    placed(
      shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, depth + 1.2, 8), wood)),
      gauge.x,
      -depth / 2 - 0.2,
      gauge.z
    )
  );
  const createDepthTag = (index: number) =>
    placed(tag(fill(layerSign, { v: axes[2][index] }), 0.28), gauge.x, layerY(index) + 0.2, gauge.z);
  const depthTags = map(range(layers), createDepthTag);
  const caption = placed(tag(fill(layersSign, { name: names[2] ?? "" }), 0.26), gauge.x, -depth - 0.75, gauge.z);

  const sprites = [...edges, ...depthTags, caption];
  const addSprite = (sprite: THREE.Sprite) => group.add(sprite);
  forEach(sprites, addSprite);

  const gaugeSigns = [...depthTags, caption];
  const homes = map(gaugeSigns, createHome);
  const screenXOf = ({ position }: THREE.Sprite) => toScreen(position.x, position.y, position.z).screenX;
  /** On the gauge, slid right until clear of the layer edges and of `signs` (hover-grown up to 1.35×). */
  const placeTags = (signs: THREE.Sprite[]) => {
    const copyPosition = ({ position }: THREE.Sprite, index: number) => position.copy(homes[index]);
    forEach(gaugeSigns, copyPosition);
    const right = (grow: number) => (sprite: THREE.Sprite) => screenXOf(sprite) + (sprite.scale.x * grow) / 2;
    const clear = (max([...map(edges, right(1)), ...map(signs, right(1.35))]) ?? 0) + 0.12;
    const readTagLeft = (depthTag: THREE.Sprite) => screenXOf(depthTag) - depthTag.scale.x / 2;
    const shift = Math.max(0, clear - (min(map(depthTags, readTagLeft)) ?? clear));
    const step = new THREE.Vector3(shift / Math.SQRT2, 0, -shift / Math.SQRT2);
    const addPosition = ({ position }: THREE.Sprite) => position.add(step);
    forEach(gaugeSigns, addPosition);
  };
  return { group, sprites, placeTags };
}
