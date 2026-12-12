import * as THREE from "three";
import { makeBlock, makeFigure, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { signSprite } from "./hall";
import { FACE, STATION_AT, TEXT } from "./layout";
import { hitMaterial } from "./tokens";
import type { ArchiveSpec, Coding, Labels } from "./types";
import { scribeName, scribeRule } from "./text";

/**
 * A scribe's corner: the scribe behind a low writing desk, the archive chest
 * beside it (on the outer side, so the two corners mirror each other) with
 * the boxes filed so far stacked on its lid, the scribe's name, filing code
 * and the archive's plaque.
 */

const CHEST = "#6b4226";

export function makeScribe(coding: Coding, archive: ArchiveSpec | undefined, labels: Labels, palette: GamePalette, ui: number) {
  const group = pickable(new THREE.Group(), { station: coding });
  const inner = new THREE.Group();
  inner.rotation.y = FACE;
  const side = coding === "kiri" ? -1 : 1;
  const ink = coding === "kiri" ? palette.nila : palette.soga;

  const figure = makeFigure(ink, palette.gold);
  figure.position.set(-0.2 * side, 0, -0.3);
  const desk = makeBlock(0.72, 0.28, 0.4, { color: "#9c6b3f", halftone: 0.4 }, 0.05);
  desk.position.set(-0.2 * side, 0, 0.18);
  const lontar = makeBlock(0.4, 0.03, 0.12, { color: "#e8d3a0", halftone: 0.3 }, 0.02);
  lontar.position.set(-0.2 * side, 0.3, 0.18);
  const chest = makeBlock(0.66, 0.36, 0.56, { color: CHEST, halftone: 0.4 }, 0.06);
  chest.position.set(0.5 * side, 0, 0);
  const trim = makeBlock(0.7, 0.07, 0.6, { color: palette.gold, halftone: 0.2, metalness: 0.4 }, 0.04);
  trim.position.set(0.5 * side, 0.36, 0);
  const hit = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.4, 1.2), hitMaterial());
  hit.position.y = 0.7;
  inner.add(figure, desk, lontar, chest, trim, hit);

  // Three plaques stacked above the scribe, each one sprite-height (≈ 1.22 × size in world y) apart.
  const step = (a: number, b: number) => ((a + b) / 2) * 1.22 * ui + 0.04;
  const plaqueY = 1.3 + (TEXT.small * ui * 1.22) / 2;
  const ruleY = plaqueY + step(TEXT.small, TEXT.sign);
  // Plaques lean toward the outer corner, leaving the middle of the floor clear.
  const lean = new THREE.Vector3(side, 0, -side).multiplyScalar(0.25);
  const name = signSprite(scribeName(coding, labels), palette, ink, palette.paper, TEXT.title * ui);
  name.position.set(lean.x, ruleY + step(TEXT.sign, TEXT.title), lean.z);
  const rule = signSprite(scribeRule(coding, labels), palette, palette.paper, palette.ink, TEXT.sign * ui);
  rule.position.set(lean.x, ruleY, lean.z);
  group.add(inner, name, rule);
  if (archive) {
    const plaque = signSprite(archive.sign, palette, palette.paperDeep, palette.ink, TEXT.small * ui);
    plaque.position.set(lean.x, plaqueY, lean.z);
    group.add(plaque);
  }
  group.position.copy(STATION_AT[coding]);

  const boxMat = makeRisoMaterial({ color: ink, halftone: 0.3 });
  const filed = { n: 0 };
  /** Stacks one more filed box on the chest lid (two columns, three high). */
  const addFiled = () => {
    const i = filed.n;
    filed.n += 1;
    if (i >= 6) return;
    const box = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.3), boxMat));
    box.position.set(0.5 * side + (i % 2 === 0 ? -0.15 : 0.15), 0.5 + Math.floor(i / 2) * 0.14, 0);
    inner.add(box);
  };
  /** World point on the chest lid where a flying box lands. */
  const lid = () => {
    inner.updateWorldMatrix(true, false);
    return inner.localToWorld(new THREE.Vector3(0.5 * side, 0.6, 0));
  };
  const bob = (elapsed: number) => (figure.position.y = Math.max(0, Math.sin(elapsed * 2.4 + side)) * 0.03);
  return { group, addFiled, lid, bob };
}

export type ScribeView = ReturnType<typeof makeScribe>;
