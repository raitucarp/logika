import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { card } from "./sculpt-begibung-mats";
import { fracText, frac } from "@/components/formats/labs/cut-frac";
import { gable } from "./sculpt-limboto-house";
import { lift, U, type LimbotoMats } from "./sculpt-limboto-mats";

/** Cage side of the keramba. */
const S = 0.34;

/**
 * Step 5 · Arfan's keramba with a bamboo gauge for adding: a 2 × 2 frame of cages on blue drums at the dry-season
 * level, nets hanging below, a guard hut, and on its corner a bamboo pole marked from tanda nol: a teal stretch up
 * to 1/2 and a gold stretch of 1/3 above it, ending at 5/6. Every mark under 5/6 is a sum p + q of a mark p under
 * 1/2 and a mark q under 1/3. Origin on the lake bed under the keramba's centre.
 */
export function makeKeramba(mats: LimbotoMats) {
  const { bamboo, drum, net, plank, zinc } = mats;
  const group = new THREE.Group();
  const y = lift(0);
  forEach([-1, 0, 1], (i) => {
    group.add(place(new THREE.BoxGeometry(2 * S + 0.04, 0.03, 0.04), bamboo, 0, y + 0.02, i * S));
    group.add(place(new THREE.BoxGeometry(0.04, 0.03, 2 * S + 0.04), bamboo, i * S, y + 0.02, 0));
  });
  const drums = map([[-S, -S], [S, -S], [-S, S], [S, S]] as const, ([x, z]) => {
    const d = place(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 12), drum, x, y - 0.01, z);
    d.rotation.z = Math.PI / 2;
    return d;
  });
  const nets = flatMap([-0.5, 0.5], (i) => map([-0.5, 0.5], (j) => place(new THREE.BoxGeometry(S - 0.05, 0.3, S - 0.05), net, i * S, y - 0.15, j * S)));
  const hut = place(new THREE.BoxGeometry(0.24, 0.2, 0.2), plank, -S + 0.04, y + 0.13, -S + 0.04);
  const roof = gable(0.3, 0.26, 0.13, zinc);
  roof.position.set(-S + 0.04, y + 0.23, -S + 0.04);
  group.add(...drums, ...nets, hut, roof, ...sumPole(mats, S, y));
  return group;
}

/** The adding pole on the keramba's front-right corner: 1/2 in teal, 1/3 more in gold, and plates (5/6 set further out, clear of 1/3). */
function sumPole(mats: LimbotoMats, at: number, y: number) {
  const { bamboo, wet, ribbonAmber, ink } = mats;
  const half = 0.5 * U;
  const third = U / 3;
  const pole = place(new THREE.CylinderGeometry(0.02, 0.02, 0.62, 10), bamboo, at, y + 0.31, at);
  const a = place(new THREE.CylinderGeometry(0.03, 0.03, half, 10), wet, at, y + half / 2, at);
  const b = place(new THREE.CylinderGeometry(0.03, 0.03, third, 10), ribbonAmber, at, y + half + third / 2, at);
  const ticks = map(range(0, 7), (k) => place(new THREE.BoxGeometry(0.07, 0.008, 0.008), ink, at + 0.05, y + (k * U) / 6, at));
  const plates = map(
    [[frac(1, 2), half / 2, "#1f7f78", 0.2], [frac(1, 3), half + third / 2, "#8a5a10", 0.2], [frac(5, 6), half + third, "#2b2118", 0.45]] as const,
    ([f, h, fg, dx]) => {
      const plate = card(fracText(f), "#fbf3e2", fg, 0.22, 0.14);
      plate.position.set(at + dx, y + h, at + 0.01);
      return plate;
    }
  );
  return [pole, a, b, ...ticks, ...plates];
}
