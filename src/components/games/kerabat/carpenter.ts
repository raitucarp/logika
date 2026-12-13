import * as THREE from "three";
import { forEach, map, times } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { at } from "./layout";
import { hitVolume, retext, sign, SIZE, txt } from "./sprites";
import { fill } from "./text";

/**
 * The thatcher's corner: a workbench, the thatcher and the stack of thatch
 * roofs still free (every new house takes one, a dismantled one gives it
 * back). In counting levels a row of numbered roof bundles lets the player
 * order exactly as many roofs as there are classes.
 */

const WOOD = "#8a5a36";

function bundleGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.26, 0);
  shape.lineTo(0.26, 0);
  shape.lineTo(0, 0.2);
  shape.lineTo(-0.26, 0);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.46, bevelEnabled: false });
  geo.translate(0, 0, -0.23);
  return geo;
}

/** Phones give the sign's height and the plaques' spots (in rows under the sign). */
export interface CarpenterPlace {
  tagY: number;
  plaque: (k: number) => THREE.Vector3;
}

export function makeCarpenter(palette: GamePalette, stock: number, choices: number, roofSign: string, ui: number, phone?: CarpenterPlace) {
  const group = pickable(new THREE.Group(), { action: "roofs" });
  const bench = makeBlock(0.7, 0.3, 0.4, { color: WOOD, halftone: 0.4 }, 0.04);
  bench.position.set(0.35, 0, -0.35);
  const figure = makeFigure(palette.sage, palette.clay);
  figure.scale.setScalar(0.66);
  figure.position.set(0.45, 0, 0.25);
  const geo = bundleGeometry();
  const mat = makeRisoMaterial({ color: palette.gold, halftone: 0.4 });
  const stack = times(stock, (k) => {
    const roof = shadowed(new THREE.Mesh(geo, mat));
    roof.position.set(-0.35, 0.02 + k * 0.17, 0.05 * (k % 2));
    roof.rotation.y = (k % 2) * 0.25;
    return roof;
  });
  const size = txt(SIZE.roof, ui);
  const tag = sign(" ", { color: palette.paper, background: palette.gold, border: palette.ink, size });
  tag.position.y = phone?.tagY ?? Math.max(1.4, 0.4 + stock * 0.17);
  group.add(bench, figure, tag, hitVolume(0.7, 1.3), ...stack);

  const plaques = map(times(choices), (k) => {
    const p = pickable(sign(String(k + 1), { color: palette.ink, background: palette.paper, border: palette.gold, size: txt(SIZE.plaque, ui) }), { declare: k + 1 });
    // Two rows of numbered bundles keep the corner narrow.
    const cols = Math.ceil(choices / 2);
    p.position.copy(phone?.plaque(k) ?? at(((k % cols) - (cols - 1) / 2) * 0.66 * ui, 1.0 + Math.floor(k / cols) * 0.85 * ui, 0.3));
    p.visible = false;
    group.add(p);
    return p;
  });

  const seen = { roofs: -1 };
  const setRoofs = (n: number) => {
    forEach(stack, (r, k) => (r.visible = k < n));
    if (n === seen.roofs) return;
    seen.roofs = n;
    retext(tag, fill(roofSign, { n }), { color: palette.paper, background: palette.gold, border: palette.ink, size });
  };
  const setDeclare = (on: boolean) => forEach(plaques, (p) => (p.visible = on));
  return { group, figure, plaques, setRoofs, setDeclare };
}

export type Carpenter = ReturnType<typeof makeCarpenter>;
