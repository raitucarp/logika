import * as THREE from "three";
import { flatMap, fromPairs, keyBy, map } from "lodash-es";
import { pairKey, productWitnesses, type Pair } from "./ops-relation-math";
import { tiePoint, type PostRig } from "./ops-loom-scene";
import {
  arcCurve,
  joinedPoints,
  loopCurve,
  makeHead,
  ropeMaterial,
  samplePoints,
  tubeAlong,
  type TieLevel,
} from "./ops-loom-ropes";

export type ProductOrder = "rs" | "sr";

/** One rope of R or S between two posts, with the head that shows its direction. */
export interface RopeRig {
  readonly key: string;
  readonly kind: "r" | "s";
  readonly pair: Pair;
  readonly curve: THREE.Curve<THREE.Vector3>;
  readonly mat: THREE.MeshPhysicalMaterial;
  readonly head: THREE.Mesh;
  /** Current position of the head along the rope (0 = start, 1 = end). */
  t: number;
}

/** One rope of a relative product: born as two tied ropes x → y → z, then pulled taut into x → z. */
export interface GoldRig {
  readonly key: string;
  readonly order: ProductOrder;
  readonly pair: Pair;
  /** Every meeting post y that joins a rope into this pair. */
  readonly via: string[];
  /** Keys of the R and S ropes that take part in some route. */
  readonly uses: string[];
  readonly joined: THREE.Vector3[];
  readonly direct: THREE.Vector3[];
  curve: THREE.Curve<THREE.Vector3>;
  readonly mesh: THREE.Mesh;
  readonly head: THREE.Mesh;
  readonly mat: THREE.MeshPhysicalMaterial;
  /** Animation progress 0 → 1 and the shape the tube was last rebuilt at. */
  p: number;
  built: number;
}

export interface LoomRig {
  readonly posts: PostRig[];
  readonly ropes: RopeRig[];
  readonly golds: GoldRig[];
}

/** P: red morning-boat threads; Q: black evening-boat threads; joined ropes in gold. */
const COLORS = { r: 0xc8352b, s: 0x24211f, gold: 0xe6be5c };

function curveFor(posts: Record<string, PostRig>, [x, y]: Pair, level: TieLevel) {
  const from = tiePoint(posts[x], level);
  if (x === y) return loopCurve(from, posts[x].base);
  const archHeight = level === "gold" ? 0.6 : 0.42;
  return arcCurve(from, tiePoint(posts[y], level), archHeight);
}

function buildRope(root: THREE.Group, posts: Record<string, PostRig>, kind: "r" | "s", pair: Pair): RopeRig {
  const curve = curveFor(posts, pair, kind);
  const mat = ropeMaterial(COLORS[kind]);
  const head = makeHead(mat);
  root.add(new THREE.Mesh(tubeAlong(curve), mat), head);
  return { key: `${kind}:${pairKey(pair)}`, kind, pair, curve, mat, head, t: 0.95 };
}

function buildGolds(root: THREE.Group, posts: Record<string, PostRig>, domain: string[], ropes: RopeRig[], order: ProductOrder): GoldRig[] {
  const [firstKind, secondKind] = order === "rs" ? (["r", "s"] as const) : (["s", "r"] as const);
  const ofKind = (kind: "r" | "s") => map(ropes.filter((rp) => rp.kind === kind), "pair");
  const ropeByKey = keyBy(ropes, "key");
  const curveOf = (kind: "r" | "s", pair: Pair) => ropeByKey[`${kind}:${pairKey(pair)}`].curve;
  return map(productWitnesses(domain, ofKind(firstKind), ofKind(secondKind)), ({ pair, via }) => {
    const { x, y, z } = via[0];
    const joined = joinedPoints(curveOf(firstKind, [x, y]), curveOf(secondKind, [y, z]));
    const mat = ropeMaterial(COLORS.gold);
    mat.opacity = 0;
    const curve = new THREE.CatmullRomCurve3(joined);
    const mesh = new THREE.Mesh(tubeAlong(curve), mat);
    const head = makeHead(mat);
    root.add(mesh, head);
    return {
      key: `${order}:${pairKey(pair)}`, order, pair, via: map(via, "y"),
      uses: flatMap(via, ({ x, y, z }) => [`${firstKind}:${pairKey([x, y])}`, `${secondKind}:${pairKey([y, z])}`]),
      joined, direct: samplePoints(curveFor(posts, pair, "gold")), curve, mesh, head, mat, p: 0, built: 0,
    };
  });
}

/** Ties every rope of R and S onto the posts and prepares (hidden) the gold ropes of R | S and S | R. */
export function buildLoomRig(root: THREE.Group, posts: PostRig[], r: Pair[], s: Pair[]): LoomRig {
  const byId = fromPairs(map(posts, (p) => [p.id, p]));
  const domain = map(posts, "id");
  const ropes = [...map(r, (pair) => buildRope(root, byId, "r", pair)), ...map(s, (pair) => buildRope(root, byId, "s", pair))];
  const golds = flatMap(["rs", "sr"] as const, (order) => buildGolds(root, byId, domain, ropes, order));
  return { posts, ropes, golds };
}
