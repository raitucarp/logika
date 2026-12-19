import * as THREE from "three";
import { forEach, fromPairs, map } from "lodash-es";
import { match } from "ts-pattern";
import type { GraphEdge } from "@/data/schema/graphs-lab";
import { laneTone } from "./grf-graph-math";
import { ISLAND_RADIUS } from "./grf-island-scene";
import { addAll } from "@/lib/three-add";

/** One sea lane ⟨from, to⟩: a wake ribbon on the water, an arrow-head and a boat sailing it. */
export interface Lane {
  readonly edge: GraphEdge;
  readonly curve: THREE.Curve<THREE.Vector3>;
  readonly mat: THREE.MeshStandardMaterial;
  readonly boat: THREE.Group;
  readonly offset: number;
}

const UP = new THREE.Vector3(0, 1, 0);
const SEA_Y = 0.05;
const COLORS = {
  idle: new THREE.Color(0xf3e3c3),
  out: new THREE.Color(0x2bb3a3),
  in: new THREE.Color(0xe6be5c),
  loop: new THREE.Color(0xf06449),
  dim: new THREE.Color(0x6f8a99),
};

/** Lane between two islands; it bows to the left of travel so ⟨x, y⟩ and ⟨y, x⟩ never overlap. */
function straitCurve(a: THREE.Vector3, b: THREE.Vector3) {
  const dir = b.clone().sub(a).setY(0).normalize();
  const side = new THREE.Vector3().crossVectors(UP, dir).multiplyScalar(-0.42);
  const start = a.clone().add(dir.clone().multiplyScalar(ISLAND_RADIUS + 0.08)).add(side.clone().multiplyScalar(0.25)).setY(SEA_Y);
  const end = b.clone().sub(dir.clone().multiplyScalar(ISLAND_RADIUS + 0.12)).add(side.clone().multiplyScalar(0.25)).setY(SEA_Y);
  const mid = start.clone().add(end).multiplyScalar(0.5).add(side).setY(SEA_Y);
  return new THREE.QuadraticBezierCurve3(start, mid, end);
}

/** A round trip that leaves the island seaward and comes home: the loop ⟨x, x⟩. */
function loopCurve(a: THREE.Vector3) {
  const out = a.clone().setY(0).normalize();
  const side = new THREE.Vector3().crossVectors(UP, out);
  const at = (o: number, s: number) => a.clone().add(out.clone().multiplyScalar(o)).add(side.clone().multiplyScalar(s)).setY(SEA_Y);
  const r = ISLAND_RADIUS;
  return new THREE.CatmullRomCurve3([at(r + 0.05, -0.28), at(r + 0.45, -0.42), at(r + 0.85, 0), at(r + 0.45, 0.42), at(r + 0.1, 0.3)]);
}

/** A small perahu: dark hull and a cream triangular sail. */
function makeBoat() {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.07), new THREE.MeshStandardMaterial({ color: 0x5a3820, roughness: 0.6 }));
  hull.position.y = 0.03;
  const sailShape = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.12, 0), new THREE.Vector2(0, 0.17)]);
  const sail = new THREE.Mesh(new THREE.ShapeGeometry(sailShape), new THREE.MeshStandardMaterial({ color: 0xf6ead0, side: THREE.DoubleSide }));
  sail.position.set(-0.05, 0.055, 0);
  g.add(hull, sail);
  return g;
}

function makeLane(edge: GraphEdge, a: THREE.Vector3, b: THREE.Vector3, index: number): { lane: Lane; group: THREE.Group } {
  const curve = edge.from === edge.to ? loopCurve(a) : straitCurve(a, b);
  const mat = new THREE.MeshStandardMaterial({ color: COLORS.idle, roughness: 0.4, transparent: true });
  const wake = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.028, 8, false), mat);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 12), mat);
  head.position.copy(curve.getPointAt(0.97));
  head.quaternion.setFromUnitVectors(UP, curve.getTangentAt(0.97).normalize());
  const boat = makeBoat();
  const group = new THREE.Group();
  group.add(wake, head, boat);
  return { lane: { edge, curve, mat, boat, offset: (index * 0.37) % 1 }, group };
}

/** Builds one lane per edge; `anchors` maps harbour id → island centre. */
export function buildLanes(root: THREE.Group, edges: GraphEdge[], anchors: Record<string, THREE.Vector3>): Lane[] {
  const built = map(edges, (e, i) => makeLane(e, anchors[e.from], anchors[e.to], i));
  addAll(root, ...map(built, "group"));
  return map(built, "lane");
}

export const anchorMap = (rigs: { id: string; anchor: THREE.Vector3 }[]) =>
  fromPairs(map(rigs, ({ id, anchor }): [string, THREE.Vector3] => [id, anchor]));

/** Per frame: boats sail their lanes; lanes take the out / in / loop colours of the picked island. */
export function stepLanes(lanes: Lane[], picked: string | null, elapsed: number) {
  const pulse = 0.5 + 0.5 * Math.sin(elapsed * 4);
  forEach(lanes, ({ offset, curve, boat, edge, mat }) => {
    const t = (elapsed * 0.09 + offset) % 1;
    const p = curve.getPointAt(t);
    const tan = curve.getTangentAt(t);
    boat.position.set(p.x, p.y - 0.02 + Math.sin(elapsed * 3 + offset * 9) * 0.006, p.z);
    boat.rotation.y = Math.atan2(-tan.z, tan.x);
    const tone = laneTone(picked, edge);
    const paint = match(tone)
      .with("dim", () => ({ opacity: 0.22, glow: 0 }))
      .with("idle", () => ({ opacity: 0.95, glow: 0.12 }))
      .otherwise(() => ({ opacity: 1, glow: 0.35 + pulse * 0.4 }));
    mat.color.copy(COLORS[tone]);
    mat.emissive.copy(COLORS[tone]);
    mat.emissiveIntensity = paint.glow;
    mat.opacity = paint.opacity;
    mat.depthWrite = paint.opacity > 0.9;
    boat.visible = tone !== "dim";
  });
}
