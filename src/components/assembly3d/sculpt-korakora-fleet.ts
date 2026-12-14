import * as THREE from "three";
import { filter, forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { MOOR_X, numberPlate, ternateZ, tidoreZ, type KorakoraMats } from "./sculpt-korakora-mats";
import { EMPTY_TERNATE, EMPTY_TIDORE, TERNATE_BERTHS, TIDORE_BERTHS, ade, hamid, writeNum } from "./sculpt-korakora-example";
import { sign, type Side } from "./sculpt-korakora-harbour";

/** A kora-kora along x: a slim hull with raised bow and stern, outrigger booms and floats, and a flag with its home number. */
function koraKora(mats: KorakoraMats, hull: THREE.Material, n: number) {
  const g = new THREE.Group();
  const body = place(new THREE.SphereGeometry(0.5, 20, 12), hull, 0, 0, 0);
  body.scale.set(0.36, 0.1, 0.1);
  g.add(body);
  forEach([-1, 1], (k) => {
    const prow = place(new THREE.CylinderGeometry(0.008, 0.016, 0.12, 8), hull, k * 0.17, 0.05, 0);
    prow.rotation.z = -k * 0.6;
    g.add(prow);
    const boom = place(new THREE.CylinderGeometry(0.006, 0.006, 0.32, 6), mats.darkTeak, k * 0.07, 0.035, 0);
    boom.rotation.x = Math.PI / 2;
    g.add(boom);
    const float = place(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 8), mats.teak, 0, 0.005, k * 0.15);
    float.rotation.z = Math.PI / 2;
    g.add(float);
  });
  g.add(place(new THREE.CylinderGeometry(0.006, 0.006, 0.2, 6), mats.darkTeak, 0, 0.1, 0));
  const flag = numberPlate(writeNum(n), 0.12, 0.08);
  flag.position.set(0, 0.18, 0.008);
  g.add(flag);
  return g;
}

/** Hull height above the floor: the boats float in the water. */
const HULL_Y = 0.08;

/**
 * One fleet moored across the strait (step 3 Ternate's under f, step 4 Tidore's under g): each boat whose berth
 * is among those shown lies at the tip of that pier on the far shore; boats bound further on are not drawn here.
 */
export function makeFleet(mats: KorakoraMats, side: Side, floorY: number) {
  const g = new THREE.Group();
  const far = -sign(side);
  const trips = side === "ternate"
    ? map(TERNATE_BERTHS, (n) => ({ n, to: hamid(n), z: hamid(n) <= 3 ? tidoreZ(hamid(n)) : null }))
    : map(TIDORE_BERTHS, (z) => ({ n: z, to: ade(z), z: ade(z) <= 6 ? ternateZ(ade(z)) : null }));
  forEach(filter(trips, (t) => t.z !== null), (t) => {
    const boat = koraKora(mats, side === "ternate" ? mats.ternate : mats.tidore, t.n);
    boat.position.set(far * MOOR_X, floorY + HULL_Y, t.z ?? 0);
    g.add(boat);
  });
  return g;
}

/** Step 5 · a red buoy on a short pole at every berth shown that no boat from across the strait takes. */
export function makeBuoys(mats: KorakoraMats, floorY: number) {
  const g = new THREE.Group();
  const spots = [...map(EMPTY_TERNATE, (n) => ({ x: -MOOR_X, z: ternateZ(n) })), ...map(EMPTY_TIDORE, (v) => ({ x: MOOR_X, z: tidoreZ(v) }))];
  forEach(spots, ({ x, z }) => {
    g.add(place(new THREE.SphereGeometry(0.06, 16, 12), mats.buoy, x, floorY + 0.1, z));
    g.add(place(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6), mats.iron, x, floorY + 0.2, z));
    g.add(place(new THREE.ConeGeometry(0.03, 0.05, 10), mats.buoy, x, floorY + 0.3, z));
  });
  return g;
}

/** An eight-pointed star in the x–y plane. */
function star(mats: KorakoraMats, r: number) {
  const shape = new THREE.Shape();
  forEach(range(16), (i) => {
    const a = (i * Math.PI) / 8 + Math.PI / 2;
    const d = i % 2 === 0 ? r : r * 0.42;
    const fn = i === 0 ? shape.moveTo.bind(shape) : shape.lineTo.bind(shape);
    fn(d * Math.cos(a), d * Math.sin(a));
  });
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false });
  geo.center();
  return place(geo, mats.star, 0, 0, 0);
}

/** Step 6 · Om Yusuf on the Maitara rock between the islands, looking up at his guiding star. */
export function makeYusufAndStar(mats: KorakoraMats) {
  const g = new THREE.Group();
  const rock = place(new THREE.DodecahedronGeometry(0.28, 0), mats.rock, 0, 0.08, 0);
  rock.scale.set(1.2, 0.55, 0.9);
  g.add(rock);
  g.add(place(new THREE.CylinderGeometry(0.05, 0.065, 0.24, 12), mats.shirt, 0, 0.35, 0));
  g.add(place(new THREE.SphereGeometry(0.05, 14, 10), mats.skin, 0, 0.52, 0));
  g.add(place(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 14), mats.darkTeak, 0, 0.58, 0));
  const arm = place(new THREE.CylinderGeometry(0.014, 0.014, 0.18, 6), mats.shirt, 0.06, 0.5, 0);
  arm.rotation.z = -0.5;
  g.add(arm);
  const s = star(mats, 0.16);
  s.position.set(0.18, 1.05, 0);
  g.add(s);
  g.add(new THREE.PointLight(0xffc86b, 0.8, 2.5).translateX(0.18).translateY(1.05));
  return g;
}
