import * as THREE from "three";
import { forEach, map, times } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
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
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.46, bevelEnabled: false });
  geometry.translate(0, 0, -0.23);
  return geometry;
}

/** The sign's height and the plaques' spots (in rows under the sign). */
export interface CarpenterPlace {
  readonly tagY: number;
  readonly plaque: (k: number) => THREE.Vector3;
}

export function makeCarpenter(palette: GamePalette, stock: number, choices: number, roofSign: string, ui: number, place: CarpenterPlace) {
  const { sage, clay, gold, paper, ink } = palette;
  const group = pickable(new THREE.Group(), { action: "roofs" });
  const bench = makeBlock(0.7, 0.3, 0.4, { color: WOOD, halftone: 0.4 }, 0.04);
  bench.position.set(0.35, 0, -0.35);
  const figure = makeFigure(sage, clay);
  figure.scale.setScalar(0.66);
  figure.position.set(0.45, 0, 0.25);
  const geometry = bundleGeometry();
  const material = makeRisoMaterial({ color: gold, halftone: 0.4 });
  const stack = times(stock, (index) => {
    const roof = shadowed(new THREE.Mesh(geometry, material));
    roof.position.set(-0.35, 0.02 + index * 0.17, 0.05 * (index % 2));
    roof.rotation.y = (index % 2) * 0.25;
    return roof;
  });
  const size = txt(SIZE.roof, ui);
  const tag = sign(" ", { color: paper, background: gold, border: ink, size });
  tag.position.y = place.tagY;
  group.add(bench, figure, tag, hitVolume(0.7, 1.3), ...stack);

  const plaques = map(times(choices), (index) => {
    const sprite = pickable(sign(String(index + 1), { color: ink, background: paper, border: gold, size: txt(SIZE.plaque, ui) }), { declare: index + 1 });
    sprite.position.copy(place.plaque(index));
    sprite.visible = false;
    group.add(sprite);
    return sprite;
  });

  const seen = { roofs: -1 };
  const setRoofs = (n: number) => {
    forEach(stack, (mesh, index) => (mesh.visible = index < n));
    if (n === seen.roofs) return;
    seen.roofs = n;
    retext(tag, fill(roofSign, { n }), { color: paper, background: gold, border: ink, size });
  };
  const setDeclare = (isOn: boolean) => forEach(plaques, (plaque) => (plaque.visible = isOn));
  return { group, figure, plaques, setRoofs, setDeclare };
}

export type Carpenter = ReturnType<typeof makeCarpenter>;
