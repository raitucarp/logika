import * as THREE from "three";
import { filter, forEach, get, map, meanBy, range } from "lodash-es";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { place } from "./sculpt-mirror-shelf";
import { BOAT_AT, LAMP_Y, TOWER_AT, VALUES, createSuarMaterials, type SuarMaterials } from "./sculpt-suar-materials";
import { makeSuarLamp, makeSuarTower } from "./sculpt-suar-tower";
import { makeDarkBuoys, makeSuarBoats } from "./sculpt-suar-boats";
import { makeCodeBook, makeGraphBeams } from "./sculpt-suar-book";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "lighthouse-codes";
const SEA_TOP = -0.6;
const SEA_RADIUS = 2.6;

/** Labels live in `copy/assembly3d.json` under `parts["lighthouse-codes"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, SEA_TOP + lift, z);

/** Pieces built in sea coordinates are re-centred on an anchor, so each part has its own socket. */
function anchored(group: THREE.Group, anchor: THREE.Vector2) {
  const recenterChild = ({ position }: THREE.Object3D) => position.sub(new THREE.Vector3(anchor.x, 0, anchor.y));
  forEach(group.children, recenterChild);
  return group;
}

const centreOf = (points: THREE.Vector2[]) => new THREE.Vector2(meanBy(points, "x"), meanBy(points, "y"));
const BOATS_MID = centreOf(BOAT_AT);

const isDarkBoat = (_: THREE.Vector2, index: number) => VALUES[index] < 0;
const DARK_MID = centreOf(filter(BOAT_AT, isDarkBoat));

const isLitBoat = (_: THREE.Vector2, index: number) => VALUES[index] >= 0;
const LIT_MID = centreOf(filter(BOAT_AT, isLitBoat));

const toRockAngle = (index: number) => (index * Math.PI) / 5 + 0.3;

/** The sea round the island: a dark basin with a granite rim and a few rocks breaking the surface. */
function buildSea(root: THREE.Group, materials: SuarMaterials) {
  const { darkTeak, sea, granite } = materials;
  root.add(
    place(new THREE.CylinderGeometry(SEA_RADIUS + 0.1, SEA_RADIUS + 0.2, 0.3, 64), darkTeak, 0, SEA_TOP - 0.15, 0)
  );
  root.add(place(new THREE.CylinderGeometry(SEA_RADIUS, SEA_RADIUS, 0.02, 64), sea, 0, SEA_TOP + 0.005, 0));
  const placeSeaRock = (angle: number, index: number) => {
    const radius = 0.1 + (index % 3) * 0.04;
    const rock = place(
      new THREE.DodecahedronGeometry(radius, 0),
      granite[index % 3],
      (SEA_RADIUS - 0.15) * Math.cos(angle),
      SEA_TOP + radius * 0.4,
      (SEA_RADIUS - 0.15) * Math.sin(angle)
    );
    rock.rotation.y = index;
    root.add(rock);
  };
  forEach(map(range(10), toRockAngle), placeSeaRock);
}

/**
 * "Mercusuar Sandi Belitung": the old lighthouse of Pulau Lengkuas, where the keeper's code book
 * answers each lantern colour with at most one light pattern. Steps: the island and the tower → the
 * five boats of A → the lamp and the four reply patterns of B → the code book f → the buoys of the
 * signals left dark (f(k)↑, f(j)↑) → the beams of the graph R_f.
 */
export function buildLighthouseCodesDiorama(
  root: THREE.Group,
  surface: SharedSurfacePack,
  registerPart: PartRegistrar
) {
  const materials = createSuarMaterials(surface);
  buildSea(root, materials);

  registerPart(
    1,
    labelFor(1),
    makeSuarTower(materials),
    at(TOWER_AT.x, TOWER_AT.y),
    at(-0.9, TOWER_AT.y - 0.6, 1.2),
    0.9
  );
  registerPart(
    2,
    labelFor(2),
    anchored(makeSuarBoats(materials), BOATS_MID),
    at(BOATS_MID.x, BOATS_MID.y),
    at(0, 1.4, 1.0),
    0.8
  );
  registerPart(
    3,
    labelFor(3),
    makeSuarLamp(materials),
    at(TOWER_AT.x, TOWER_AT.y, LAMP_Y),
    at(0.7, TOWER_AT.y - 0.4, LAMP_Y + 0.8),
    0.4
  );

  const book = makeCodeBook(materials);
  book.rotation.y = -0.5;
  registerPart(4, labelFor(4), book, at(TOWER_AT.x + 0.42, TOWER_AT.y + 0.42, 0.14), at(1.9, -1.4, 1.2), 0.4);

  registerPart(
    5,
    labelFor(5),
    anchored(makeDarkBuoys(materials), DARK_MID),
    at(DARK_MID.x, DARK_MID.y),
    at(DARK_MID.x - 0.4, DARK_MID.y + 0.9, 0.9),
    0.4
  );
  registerPart(
    6,
    labelFor(6),
    anchored(makeGraphBeams(materials), LIT_MID),
    at(LIT_MID.x, LIT_MID.y),
    at(LIT_MID.x + 0.6, LIT_MID.y + 0.8, 1.1),
    0.5
  );
}
