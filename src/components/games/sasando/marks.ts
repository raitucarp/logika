import * as THREE from "three";
import { sortBy, times } from "lodash-es";
import { makeBlock } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import type { Picture } from "./picture-base";
import { SIZE, type Plan } from "./plan";
import { setText, sizedLabel } from "./ruler-rows";

interface ListLinePartsInput {
  bar: THREE.Mesh<THREE.BoxGeometry, THREE.MeshBasicMaterial>;
  text: THREE.Sprite;
}

interface OtherLine {
  bar: THREE.Mesh<THREE.BoxGeometry, THREE.MeshBasicMaterial>;
  text: THREE.Sprite;
  value: number;
}

interface HasVisibleInput {
  bar: THREE.Mesh<THREE.BoxGeometry, THREE.MeshBasicMaterial>;
}

/**
 * Marks laid over the strings: the gate post after turn ℓ, the ε band from
 * the gate to the end of the frame (green while the heard pitches fit in it,
 * red when two of them are ε or more apart), horizontal lines for targets
 * and tones with their labels on the right (pushed apart so they never
 * overlap), and the shaded region of a set such as {x : x·x < 2}.
 */

const MAX_LINES = 6;
const flat = (color: string, opacity: number) =>
  new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });

interface MarksLife {
  picture: Picture | null;
}

const listLineParts = ({ bar, text }: ListLinePartsInput) => [bar, text];
const hasVisible = ({ bar }: HasVisibleInput) => bar.visible;

type YOfFunction = (pitch: number) => number;

export function makeMarks(plan: Plan, palette: GamePalette) {
  const { soga, sage, paper, ink } = palette;
  const { rightX, leftX, topY, bottomY, lineX, stringPositions, deltaX } = plan;
  const group = new THREE.Group();
  const width = rightX - leftX;
  const gate = makeBlock(0.08, topY - bottomY + 0.5, 0.08, { color: soga, halftone: 0.2 }, 0.02);
  const flag = makeBlock(0.26, 0.16, 0.04, { color: soga, halftone: 0.2 }, 0.02);
  flag.position.set(0.15, topY - bottomY + 0.32, 0);
  const gateGroup = addAll(new THREE.Group(), gate, flag);
  const bandMaterial = flat(sage, 0.26);
  const band = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.04), bandMaterial);
  const edgeMaterial = new THREE.MeshBasicMaterial({ color: sage });
  const createEdge = () => new THREE.Mesh(new THREE.BoxGeometry(1, 0.03, 0.05), edgeMaterial);
  const edges = times(2, createEdge);
  const lineStyle = (color: string) => ({ color, size: SIZE.line, background: paper, border: color });
  const createLine = () => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(width, 0.03, 0.04), new THREE.MeshBasicMaterial({ color: ink }));
    bar.position.set((leftX + rightX) / 2, 0, 0.06);
    const text = sizedLabel("", lineStyle(ink), plan.textScale);
    text.position.x = lineX;
    return { bar, text, value: 0 };
  };
  const lines = times(MAX_LINES, createLine);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(width, 1, 0.03), flat(sage, 0.2));
  slab.position.set((leftX + rightX) / 2, 0, -0.04);
  const slabText = sizedLabel("", lineStyle(sage), plan.textScale);
  slabText.position.x = lineX;
  addAll(group, gateGroup, band, ...edges, ...lines.flatMap(listLineParts), slab, slabText);
  const life: MarksLife = { picture: null };

  const set = (picture: Picture) => {
    life.picture = picture;
    gateGroup.visible = picture.gate !== null;
    if (picture.gate !== null) gateGroup.position.set(stringPositions(picture.gate) + deltaX / 2, bottomY - 0.25, 0.04);
    band.visible = !!picture.band;
    const setEdgeVisible = (edge: THREE.Mesh<THREE.BoxGeometry, THREE.MeshBasicMaterial>) =>
      (edge.visible = !!picture.band);
    edges.forEach(setEdgeVisible);
    const color = picture.band?.isBad ? soga : sage;
    bandMaterial.color.set(color);
    edgeMaterial.color.set(color);
    const refreshLine = (otherLine: OtherLine, index: number) => {
      const { bar } = otherLine;
      const line = picture.lines[index];
      bar.visible = !!line;
      setText(otherLine.text, line?.text ?? "", lineStyle(line ? palette[line.tone] : ink));
      if (!line) return;
      bar.material.color.set(palette[line.tone]);
      otherLine.value = line.value;
    };
    lines.forEach(refreshLine);
    slab.visible = !!picture.slab;
    setText(slabText, picture.slab?.text ?? "", lineStyle(sage));
  };

  /** Follows the (animated) window. */
  const place = (yOf: YOfFunction) => {
    const { picture } = life;
    if (!picture) return;
    if (picture.band) {
      const x0 = stringPositions(0) + picture.band.from * deltaX;
      const [y0, y1] = [yOf(picture.band.low), yOf(picture.band.high)];
      band.position.set((x0 + rightX) / 2, (y0 + y1) / 2, 0.02);
      band.scale.set(Math.max(0.01, rightX - x0), Math.max(0.02, y1 - y0), 1);
      const placeEdge = (
        { position, scale }: THREE.Mesh<THREE.BoxGeometry, THREE.MeshBasicMaterial>,
        index: number
      ) => {
        position.set((x0 + rightX) / 2, index === 0 ? y0 : y1, 0.04);
        scale.x = Math.max(0.01, rightX - x0);
      };
      edges.forEach(placeEdge);
    }
    const gap = SIZE.line * plan.textScale * 1.08;
    const shown = sortBy(lines.filter(hasVisible), "value");
    const accumulateLineHeights = (floor: number, heightLine: OtherLine) => {
      const { bar } = heightLine;
      bar.position.y = yOf(heightLine.value);
      heightLine.text.position.y = Math.max(bar.position.y, floor);
      return heightLine.text.position.y + gap;
    };
    shown.reduce(accumulateLineHeights, -Infinity);
    if (picture.slab) {
      const top = yOf(picture.slab.high);
      slab.position.y = (bottomY + top) / 2;
      slab.scale.y = Math.max(0.01, top - bottomY);
      slabText.position.y = top - gap / 2;
    }
  };

  return { group, set, place };
}

export type Marks = ReturnType<typeof makeMarks>;
