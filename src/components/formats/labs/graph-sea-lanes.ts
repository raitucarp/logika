import * as THREE from "three";
import { forEach, fromPairs, map } from "lodash-es";
import { match } from "ts-pattern";
import type { GraphEdge } from "@/data/schema/graphs-lab";
import { laneTone } from "./graph-graph-math";
import { ISLAND_RADIUS } from "./graph-island-scene";
import { addAll } from "@/lib/three-add";

interface ToAnchorEntryInput {
  id: string;
  anchor: THREE.Vector3;
}

/** One sea lane ⟨from, to⟩: a wake ribbon on the water, an arrow-head and a boat sailing it. */
export interface Lane {
  readonly edge: GraphEdge;
  readonly curve: THREE.Curve<THREE.Vector3>;
  readonly material: THREE.MeshStandardMaterial;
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
function straitCurve(firstVector: THREE.Vector3, secondVector: THREE.Vector3) {
  const direction = secondVector.clone().sub(firstVector).setY(0).normalize();
  const side = new THREE.Vector3().crossVectors(UP, direction).multiplyScalar(-0.42);
  const start = firstVector
    .clone()
    .add(direction.clone().multiplyScalar(ISLAND_RADIUS + 0.08))
    .add(side.clone().multiplyScalar(0.25))
    .setY(SEA_Y);
  const end = secondVector
    .clone()
    .sub(direction.clone().multiplyScalar(ISLAND_RADIUS + 0.12))
    .add(side.clone().multiplyScalar(0.25))
    .setY(SEA_Y);
  const mid = start.clone().add(end).multiplyScalar(0.5).add(side).setY(SEA_Y);
  return new THREE.QuadraticBezierCurve3(start, mid, end);
}

/** A round trip that leaves the island seaward and comes home: the loop ⟨x, x⟩. */
function loopCurve(vector: THREE.Vector3) {
  const out = vector.clone().setY(0).normalize();
  const side = new THREE.Vector3().crossVectors(UP, out);
  const at = (outward: number, sideways: number) =>
    vector.clone().add(out.clone().multiplyScalar(outward)).add(side.clone().multiplyScalar(sideways)).setY(SEA_Y);
  const radius = ISLAND_RADIUS;
  return new THREE.CatmullRomCurve3([
    at(radius + 0.05, -0.28),
    at(radius + 0.45, -0.42),
    at(radius + 0.85, 0),
    at(radius + 0.45, 0.42),
    at(radius + 0.1, 0.3),
  ]);
}

/** A small perahu: dark hull and a cream triangular sail. */
function makeBoat() {
  const group = new THREE.Group();
  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.05, 0.07),
    new THREE.MeshStandardMaterial({ color: 0x5a3820, roughness: 0.6 })
  );
  hull.position.y = 0.03;
  const sailShape = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.12, 0), new THREE.Vector2(0, 0.17)]);
  const sail = new THREE.Mesh(
    new THREE.ShapeGeometry(sailShape),
    new THREE.MeshStandardMaterial({ color: 0xf6ead0, side: THREE.DoubleSide })
  );
  sail.position.set(-0.05, 0.055, 0);
  group.add(hull, sail);
  return group;
}

function makeLane(
  edge: GraphEdge,
  firstVector: THREE.Vector3,
  secondVector: THREE.Vector3,
  index: number
): { lane: Lane; group: THREE.Group } {
  const curve = edge.from === edge.to ? loopCurve(firstVector) : straitCurve(firstVector, secondVector);
  const material = new THREE.MeshStandardMaterial({ color: COLORS.idle, roughness: 0.4, transparent: true });
  const wake = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.028, 8, false), material);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 12), material);
  head.position.copy(curve.getPointAt(0.97));
  head.quaternion.setFromUnitVectors(UP, curve.getTangentAt(0.97).normalize());
  const boat = makeBoat();
  const group = new THREE.Group();
  group.add(wake, head, boat);
  return { lane: { edge, curve, material, boat, offset: (index * 0.37) % 1 }, group };
}

/** Builds one lane per edge; `anchors` maps harbour id → island centre. */
export function buildLanes(root: THREE.Group, edges: GraphEdge[], anchors: Record<string, THREE.Vector3>): Lane[] {
  const makeLaneEdge = (edge: GraphEdge, index: number) => makeLane(edge, anchors[edge.from], anchors[edge.to], index);
  const built = map(edges, makeLaneEdge);
  addAll(root, ...map(built, "group"));
  return map(built, "lane");
}

const toAnchorEntry = ({ id, anchor }: ToAnchorEntryInput): [string, THREE.Vector3] => [id, anchor];

export const anchorMap = (rigs: ToAnchorEntryInput[]) => fromPairs(map(rigs, toAnchorEntry));

const whenFaded = () => ({ opacity: 0.22, glow: 0 });
const whenIdle = () => ({ opacity: 0.95, glow: 0.12 });

/** Per frame: boats sail their lanes; lanes take the out / in / loop colours of the picked island. */
export function stepLanes(lanes: Lane[], picked: string | null, elapsed: number) {
  const pulse = 0.5 + 0.5 * Math.sin(elapsed * 4);
  const sailLane = ({ offset, curve, boat, edge, material }: Lane) => {
    const progress = (elapsed * 0.09 + offset) % 1;
    const vector = curve.getPointAt(progress);
    const tan = curve.getTangentAt(progress);
    boat.position.set(vector.x, vector.y - 0.02 + Math.sin(elapsed * 3 + offset * 9) * 0.006, vector.z);
    boat.rotation.y = Math.atan2(-tan.z, tan.x);
    const tone = laneTone(picked, edge);
    const otherwisePaint = () => ({ opacity: 1, glow: 0.35 + pulse * 0.4 });
    const paint = match(tone).with("dim", whenFaded).with("idle", whenIdle).otherwise(otherwisePaint);
    material.color.copy(COLORS[tone]);
    material.emissive.copy(COLORS[tone]);
    material.emissiveIntensity = paint.glow;
    material.opacity = paint.opacity;
    material.depthWrite = paint.opacity > 0.9;
    boat.visible = tone !== "dim";
  };
  forEach(lanes, sailLane);
}
