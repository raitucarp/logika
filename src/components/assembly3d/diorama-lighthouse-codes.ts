import * as THREE from "three";
import { filter, forEach, get, map, meanBy, range } from "lodash-es";
import type { PartRegistrar, SharedPBRPack } from "./types";
import { place } from "./sculpt-mirror-shelf";
import { BOAT_AT, LAMP_Y, TOWER_AT, VALUES, createSuarMats, type SuarMats } from "./sculpt-suar-mats";
import { makeSuarLamp, makeSuarTower } from "./sculpt-suar-tower";
import { makeDarkBuoys, makeSuarBoats } from "./sculpt-suar-boats";
import { makeCodeBook, makeGraphBeams } from "./sculpt-suar-book";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "lighthouse-codes";
const SEA_TOP = -0.6;
const SEA_R = 2.6;

/** Labels live in `copy/assembly3d.json` under `parts["lighthouse-codes"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, SEA_TOP + lift, z);

/** Pieces built in sea coordinates are re-centred on an anchor, so each part has its own socket. */
function anchored(g: THREE.Group, anchor: THREE.Vector2) {
  forEach(g.children, ({ position }) => position.sub(new THREE.Vector3(anchor.x, 0, anchor.y)));
  return g;
}

const centreOf = (points: THREE.Vector2[]) => new THREE.Vector2(meanBy(points, "x"), meanBy(points, "y"));
const BOATS_MID = centreOf(BOAT_AT);
const DARK_MID = centreOf(filter(BOAT_AT, (_, i) => VALUES[i] < 0));
const LIT_MID = centreOf(filter(BOAT_AT, (_, i) => VALUES[i] >= 0));

/** The sea round the island: a dark basin with a granite rim and a few rocks breaking the surface. */
function buildSea(root: THREE.Group, mats: SuarMats) {
  const { darkTeak, sea, granite } = mats;
  root.add(place(new THREE.CylinderGeometry(SEA_R + 0.1, SEA_R + 0.2, 0.3, 64), darkTeak, 0, SEA_TOP - 0.15, 0));
  root.add(place(new THREE.CylinderGeometry(SEA_R, SEA_R, 0.02, 64), sea, 0, SEA_TOP + 0.005, 0));
  forEach(
    map(range(10), (k) => (k * Math.PI) / 5 + 0.3),
    (a, k) => {
      const r = 0.1 + (k % 3) * 0.04;
      const rock = place(new THREE.DodecahedronGeometry(r, 0), granite[k % 3], (SEA_R - 0.15) * Math.cos(a), SEA_TOP + r * 0.4, (SEA_R - 0.15) * Math.sin(a));
      rock.rotation.y = k;
      root.add(rock);
    }
  );
}

/**
 * "Mercusuar Sandi Belitung": the old lighthouse of Pulau Lengkuas, where the keeper's code book
 * answers each lantern colour with at most one light pattern. Steps: the island and the tower → the
 * five boats of A → the lamp and the four reply patterns of B → the code book f → the buoys of the
 * signals left dark (f(k)↑, f(j)↑) → the beams of the graph R_f.
 */
export function buildLighthouseCodesDiorama(root: THREE.Group, pbr: SharedPBRPack, registerPart: PartRegistrar) {
  const mats = createSuarMats(pbr);
  buildSea(root, mats);

  registerPart(1, labelFor(1), makeSuarTower(mats), at(TOWER_AT.x, TOWER_AT.y), at(-0.9, TOWER_AT.y - 0.6, 1.2), 0.9);
  registerPart(2, labelFor(2), anchored(makeSuarBoats(mats), BOATS_MID), at(BOATS_MID.x, BOATS_MID.y), at(0, 1.4, 1.0), 0.8);
  registerPart(3, labelFor(3), makeSuarLamp(mats), at(TOWER_AT.x, TOWER_AT.y, LAMP_Y), at(0.7, TOWER_AT.y - 0.4, LAMP_Y + 0.8), 0.4);

  const book = makeCodeBook(mats);
  book.rotation.y = -0.5;
  registerPart(4, labelFor(4), book, at(TOWER_AT.x + 0.42, TOWER_AT.y + 0.42, 0.14), at(1.9, -1.4, 1.2), 0.4);

  registerPart(5, labelFor(5), anchored(makeDarkBuoys(mats), DARK_MID), at(DARK_MID.x, DARK_MID.y), at(DARK_MID.x - 0.4, DARK_MID.y + 0.9, 0.9), 0.4);
  registerPart(6, labelFor(6), anchored(makeGraphBeams(mats), LIT_MID), at(LIT_MID.x, LIT_MID.y), at(LIT_MID.x + 0.6, LIT_MID.y + 0.8, 1.1), 0.5);
}
