import * as THREE from "three";
import { flatMap, fromPairs, keyBy, map } from "lodash-es";
import { pairKey, productWitnesses, type Pair } from "./operations-relation-math";
import { tiePoint, type PostRig } from "./operations-loom-scene";
import {
  arcCurve,
  joinedPoints,
  loopCurve,
  makeHead,
  ropeMaterial,
  samplePoints,
  tubeAlong,
  type TieLevel,
} from "./operations-loom-ropes";
import type { PropertiesArrow } from "@/data/schema/properties-lab";
import type { Route } from "./operations-relation-math";

interface CreateBuildGoldInput {
  pair: PropertiesArrow;
  via: Route[];
}

type Order = "rs" | "sr";

export type ProductOrder = "rs" | "sr";

/** One rope of R or S between two posts, with the head that shows its direction. */
export interface RopeRig {
  readonly key: string;
  readonly kind: "r" | "s";
  readonly pair: Pair;
  readonly curve: THREE.Curve<THREE.Vector3>;
  readonly material: THREE.MeshPhysicalMaterial;
  readonly head: THREE.Mesh;
  /** Current position of the head along the rope (0 = start, 1 = end). */
  headProgress: number;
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
  readonly material: THREE.MeshPhysicalMaterial;
  /** Animation progress 0 → 1 and the shape the tube was last rebuilt at. */
  progress: number;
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

type BuildRopeKind = "r" | "s";

function buildRope(root: THREE.Group, posts: Record<string, PostRig>, kind: BuildRopeKind, pair: Pair): RopeRig {
  const curve = curveFor(posts, pair, kind);
  const material = ropeMaterial(COLORS[kind]);
  const head = makeHead(material);
  root.add(new THREE.Mesh(tubeAlong(curve), material), head);
  return { key: `${kind}:${pairKey(pair)}`, kind, pair, curve, material, head, headProgress: 0.95 };
}

function buildGolds(
  root: THREE.Group,
  posts: Record<string, PostRig>,
  domain: string[],
  ropes: RopeRig[],
  order: ProductOrder
): GoldRig[] {
  const [firstKind, secondKind] = order === "rs" ? (["r", "s"] as const) : (["s", "r"] as const);
  const ofKind = (kind: BuildRopeKind) => {
    const isKind = (rope: RopeRig) => rope.kind === kind;
    return map(ropes.filter(isKind), "pair");
  };
  const ropeByKey = keyBy(ropes, "key");
  const curveOf = (kind: BuildRopeKind, pair: Pair) => ropeByKey[`${kind}:${pairKey(pair)}`].curve;
  const createBuildGold = ({ pair, via }: CreateBuildGoldInput) => {
    const { x, y, z } = via[0];
    const joined = joinedPoints(curveOf(firstKind, [x, y]), curveOf(secondKind, [y, z]));
    const material = ropeMaterial(COLORS.gold);
    material.opacity = 0;
    const curve = new THREE.CatmullRomCurve3(joined);
    const mesh = new THREE.Mesh(tubeAlong(curve), material);
    const head = makeHead(material);
    root.add(mesh, head);
    const listRopeKeys = ({ x, y, z }: Route) => [
      `${firstKind}:${pairKey([x, y])}`,
      `${secondKind}:${pairKey([y, z])}`,
    ];
    return {
      key: `${order}:${pairKey(pair)}`,
      order,
      pair,
      via: map(via, "y"),
      uses: flatMap(via, listRopeKeys),
      joined,
      direct: samplePoints(curveFor(posts, pair, "gold")),
      curve,
      mesh,
      head,
      material,
      progress: 0,
      built: 0,
    };
  };
  return map(productWitnesses(domain, ofKind(firstKind), ofKind(secondKind)), createBuildGold);
}

/** Ties every rope of R and S onto the posts and prepares (hidden) the gold ropes of R | S and S | R. */
export function buildLoomRig(
  root: THREE.Group,
  posts: PostRig[],
  firstRelation: Pair[],
  secondRelation: Pair[]
): LoomRig {
  const toPostEntry = (post: PostRig): [string, PostRig] => [post.id, post];
  const byId = fromPairs(map(posts, toPostEntry));
  const domain = map(posts, "id");
  const buildFirstRope = (pair: PropertiesArrow) => buildRope(root, byId, "r", pair);
  const buildSecondRope = (pair: PropertiesArrow) => buildRope(root, byId, "s", pair);
  const ropes = [...map(firstRelation, buildFirstRope), ...map(secondRelation, buildSecondRope)];
  const createGold = (order: Order) => buildGolds(root, byId, domain, ropes, order);
  const golds = flatMap(["rs", "sr"] as const, createGold);
  return { posts, ropes, golds };
}
