import * as THREE from "three";
import { makeBlock, makeFigure, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { signSprite } from "./signs";
import { FACE, plaqueYValues, TEXT } from "./layout";
import { hitMaterial } from "./tokens";
import type { ArchiveSpecification, Coding, Labels } from "./types";
import { scribeName, scribeRule } from "./text";

/**
 * A scribe's corner: the scribe behind a low writing desk, the archive chest
 * beside it (on the outer side, so the two corners mirror each other) with
 * the boxes filed so far stacked on its lid, the scribe's name, filing code
 * and the archive's plaque.
 */

const CHEST = "#6b4226";

export function makeScribe(
  coding: Coding,
  archive: ArchiveSpecification | undefined,
  labels: Labels,
  palette: GamePalette
) {
  const { nila, soga, gold, paper, paperDeep } = palette;
  const group = pickable(new THREE.Group(), { station: coding });
  const inner = new THREE.Group();
  inner.rotation.y = FACE;
  const side = coding === "kiri" ? -1 : 1;
  const ink = coding === "kiri" ? nila : soga;

  const figure = makeFigure(ink, gold);
  figure.position.set(-0.2 * side, 0, -0.3);
  const desk = makeBlock(0.72, 0.28, 0.4, { color: "#9c6b3f", halftone: 0.4 }, 0.05);
  desk.position.set(-0.2 * side, 0, 0.18);
  const lontar = makeBlock(0.4, 0.03, 0.12, { color: "#e8d3a0", halftone: 0.3 }, 0.02);
  lontar.position.set(-0.2 * side, 0.3, 0.18);
  const chest = makeBlock(0.66, 0.36, 0.56, { color: CHEST, halftone: 0.4 }, 0.06);
  chest.position.set(0.5 * side, 0, 0);
  const trim = makeBlock(0.7, 0.07, 0.6, { color: gold, halftone: 0.2, metalness: 0.4 }, 0.04);
  trim.position.set(0.5 * side, 0.36, 0);
  // The click volume hugs the desk and the chest, so it does not reach toward the middle of the floor.
  const hit = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.4, 1.2), hitMaterial());
  hit.position.set(0.15 * side, 0.7, 0);
  inner.add(figure, desk, lontar, chest, trim, hit);

  const name = signSprite(scribeName(coding, labels), palette, ink, paper, TEXT.title);
  const rule = signSprite(scribeRule(coding, labels), palette, paper, palette.ink, TEXT.sign);
  const plaque = archive ? signSprite(archive.sign, palette, paperDeep, palette.ink, TEXT.small) : null;
  group.add(inner, name, rule, ...(plaque ? [plaque] : []));
  /**
   * Stacks the three plaques above the scribe for text scale `ui` (the sprites themselves are resized by `restyle`).
   * On wide canvases they lean toward the outer corner, leaving the middle of the floor clear.
   */
  const stack = (ui: number, isPortrait = false) => {
    const y = plaqueYValues(ui);
    const lean = new THREE.Vector3(side, 0, -side).multiplyScalar(isPortrait ? 0 : 0.25);
    name.position.set(lean.x, y.name, lean.z);
    rule.position.set(lean.x, y.rule, lean.z);
    plaque?.position.set(lean.x, y.archive, lean.z);
  };
  stack(1);

  const boxMaterial = makeRisoMaterial({ color: ink, halftone: 0.3 });
  const filed = { count: 0 };
  /** Stacks one more filed box on the chest lid (two columns, three high). */
  const addFiled = () => {
    const index = filed.count;
    filed.count += 1;
    if (index >= 6) return;
    const box = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.3), boxMaterial));
    box.position.set(0.5 * side + (index % 2 === 0 ? -0.15 : 0.15), 0.5 + Math.floor(index / 2) * 0.14, 0);
    inner.add(box);
  };
  /** World point on the chest lid where a flying box lands. */
  const lid = () => {
    inner.updateWorldMatrix(true, false);
    return inner.localToWorld(new THREE.Vector3(0.5 * side, 0.6, 0));
  };
  const bob = (elapsed: number) => (figure.position.y = Math.max(0, Math.sin(elapsed * 2.4 + side)) * 0.03);
  return { group, addFiled, lid, bob, stack };
}

export type ScribeView = ReturnType<typeof makeScribe>;
