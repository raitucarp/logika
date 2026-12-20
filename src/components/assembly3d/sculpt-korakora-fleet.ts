import * as THREE from "three";
import { filter, forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { MOOR_X, numberPlate, ternateZ, tidoreZ, type KorakoraMaterials } from "./sculpt-korakora-materials";
import {
  EMPTY_TERNATE,
  EMPTY_TIDORE,
  TERNATE_BERTHS,
  TIDORE_BERTHS,
  ade,
  hamid,
  writeNumber,
} from "./sculpt-korakora-example";
import { sign, type Side } from "./sculpt-korakora-harbour";

interface HasZInput {
  z: number | null;
}

interface MoorFleetBoatInput {
  ternateBerth: number;
  z: number | null;
}

interface PlaceBerthBuoyInput {
  x: number;
  z: number;
}

/** A kora-kora along x: a slim hull with raised bow and stern, outrigger booms and floats, and a flag with its home number. */
function koraKora(materials: KorakoraMaterials, hull: THREE.Material, homeBerth: number) {
  const { darkTeak, teak } = materials;
  const group = new THREE.Group();
  const body = place(new THREE.SphereGeometry(0.5, 20, 12), hull, 0, 0, 0);
  body.scale.set(0.36, 0.1, 0.1);
  group.add(body);
  const addOutriggerSide = (side: number) => {
    const prow = place(new THREE.CylinderGeometry(0.008, 0.016, 0.12, 8), hull, side * 0.17, 0.05, 0);
    prow.rotation.z = -side * 0.6;
    group.add(prow);
    const boom = place(new THREE.CylinderGeometry(0.006, 0.006, 0.32, 6), darkTeak, side * 0.07, 0.035, 0);
    boom.rotation.x = Math.PI / 2;
    group.add(boom);
    const float = place(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 8), teak, 0, 0.005, side * 0.15);
    float.rotation.z = Math.PI / 2;
    group.add(float);
  };
  forEach([-1, 1], addOutriggerSide);
  group.add(place(new THREE.CylinderGeometry(0.006, 0.006, 0.2, 6), darkTeak, 0, 0.1, 0));
  const flag = numberPlate(writeNumber(homeBerth), 0.12, 0.08);
  flag.position.set(0, 0.18, 0.008);
  group.add(flag);
  return group;
}

/** Hull height above the floor: the boats float in the water. */
const HULL_Y = 0.08;

const describeTernateTrip = (ternateBerth: number) => ({
  ternateBerth,
  to: hamid(ternateBerth),
  z: hamid(ternateBerth) <= 3 ? tidoreZ(hamid(ternateBerth)) : null,
});
const describeTidoreTrip = (z: number) => ({ ternateBerth: z, to: ade(z), z: ade(z) <= 6 ? ternateZ(ade(z)) : null });
const hasZ = ({ z }: HasZInput) => z !== null;

/**
 * One fleet moored across the strait (step 3 Ternate's under f, step 4 Tidore's under g): each boat whose berth
 * is among those shown lies at the tip of that pier on the far shore; boats bound further on are not drawn here.
 */
export function makeFleet(materials: KorakoraMaterials, side: Side, floorY: number) {
  const { ternate, tidore } = materials;
  const group = new THREE.Group();
  const far = -sign(side);
  const trips = side === "ternate" ? map(TERNATE_BERTHS, describeTernateTrip) : map(TIDORE_BERTHS, describeTidoreTrip);
  const moorFleetBoat = ({ ternateBerth, z }: MoorFleetBoatInput) => {
    const boat = koraKora(materials, side === "ternate" ? ternate : tidore, ternateBerth);
    boat.position.set(far * MOOR_X, floorY + HULL_Y, z ?? 0);
    group.add(boat);
  };
  forEach(filter(trips, hasZ), moorFleetBoat);
  return group;
}

const toTernateBuoySpot = (berth: number) => ({ x: -MOOR_X, z: ternateZ(berth) });
const toTidoreBuoySpot = (berth: number) => ({ x: MOOR_X, z: tidoreZ(berth) });

/** Step 5 · a red buoy on a short pole at every berth shown that no boat from across the strait takes. */
export function makeBuoys(materials: KorakoraMaterials, floorY: number) {
  const { buoy, iron } = materials;
  const group = new THREE.Group();
  const spots = [...map(EMPTY_TERNATE, toTernateBuoySpot), ...map(EMPTY_TIDORE, toTidoreBuoySpot)];
  const placeBerthBuoy = ({ x, z }: PlaceBerthBuoyInput) => {
    group.add(place(new THREE.SphereGeometry(0.06, 16, 12), buoy, x, floorY + 0.1, z));
    group.add(place(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6), iron, x, floorY + 0.2, z));
    group.add(place(new THREE.ConeGeometry(0.03, 0.05, 10), buoy, x, floorY + 0.3, z));
  };
  forEach(spots, placeBerthBuoy);
  return group;
}

/** An eight-pointed star in the x–y plane. */
function star(materials: KorakoraMaterials, radius: number) {
  const shape = new THREE.Shape();
  const traceStarPoint = (index: number) => {
    const angle = (index * Math.PI) / 8 + Math.PI / 2;
    const pointRadius = index % 2 === 0 ? radius : radius * 0.42;
    const mapping = index === 0 ? shape.moveTo.bind(shape) : shape.lineTo.bind(shape);
    mapping(pointRadius * Math.cos(angle), pointRadius * Math.sin(angle));
  };
  forEach(range(16), traceStarPoint);
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false });
  geometry.center();
  return place(geometry, materials.star, 0, 0, 0);
}

/** Step 6 · Om Yusuf on the Maitara rock between the islands, looking up at his guiding star. */
export function makeYusufAndStar(materials: KorakoraMaterials) {
  const { rock: rockMaterial, shirt, skin, darkTeak } = materials;
  const group = new THREE.Group();
  const rock = place(new THREE.DodecahedronGeometry(0.28, 0), rockMaterial, 0, 0.08, 0);
  rock.scale.set(1.2, 0.55, 0.9);
  group.add(rock);
  group.add(place(new THREE.CylinderGeometry(0.05, 0.065, 0.24, 12), shirt, 0, 0.35, 0));
  group.add(place(new THREE.SphereGeometry(0.05, 14, 10), skin, 0, 0.52, 0));
  group.add(place(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 14), darkTeak, 0, 0.58, 0));
  const arm = place(new THREE.CylinderGeometry(0.014, 0.014, 0.18, 6), shirt, 0.06, 0.5, 0);
  arm.rotation.z = -0.5;
  group.add(arm);
  const mesh = star(materials, 0.16);
  mesh.position.set(0.18, 1.05, 0);
  group.add(mesh);
  group.add(new THREE.PointLight(0xffc86b, 0.8, 2.5).translateX(0.18).translateY(1.05));
  return group;
}
