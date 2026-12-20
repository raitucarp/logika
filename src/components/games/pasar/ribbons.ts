import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { makeRisoMaterial } from "../engine";
import type { GamePalette } from "../engine";
import type { ScreenBox } from "./frame";
import { edgeKey } from "./edges";
import { ANCHOR_Y } from "./stall";
import { spreadTags } from "./tags";
import type { Edge, Specification, StallSpecification } from "./types";
import { Entry } from "./ribbon-curve";
import type { BannedTextFunction } from "./ribbon-tags";
import { createRibbonTags } from "./ribbon-tags";

export interface RibbonSet {
  readonly laid: Edge[];
  readonly fixed: Edge[];
  readonly ghosts: Edge[];
  readonly banned: Edge[];
  readonly contract: number;
}

type ColorOfFunction = (id: string) => string;

type BlockedFunction = () => ScreenBox[];

export function createRibbons(
  root: THREE.Group,
  specification: Specification,
  palette: GamePalette,
  colorOf: ColorOfFunction,
  bannedText: BannedTextFunction,
  blocked: BlockedFunction
) {
  const { inkSoft, paper, soga, ink } = palette;
  const { stalls } = specification;
  const group = new THREE.Group();
  root.add(group);
  const head = new THREE.ConeGeometry(0.08, 0.22, 8);
  const pairStallWithInk = ({ id }: StallSpecification) =>
    [
      id,
      makeRisoMaterial({ color: colorOf(id), emissive: colorOf(id), emissiveIntensity: 0.3, halftone: 0.15 }),
    ] as const;
  const inks = new Map(map(stalls, pairStallWithInk));
  const gold = makeRisoMaterial({
    color: palette.gold,
    emissive: palette.gold,
    emissiveIntensity: 0.4,
    metalness: 0.3,
    halftone: 0.1,
  });
  const ghost = new THREE.MeshBasicMaterial({ color: inkSoft, transparent: true, opacity: 0.34, depthWrite: false });
  const anchorOf = (id: string) => {
    const isAnchorStall = (stall: StallSpecification) => stall.id === id;
    const at = stalls.find(isAnchorStall)?.at ?? [0, 0];
    return new THREE.Vector3(at[0], ANCHOR_Y, at[1]);
  };
  const seen = { key: "", keys: new Set<string>(), contract: -1, ui: 1 };
  const growing = new Set<{ geometry: THREE.BufferGeometry; tip: THREE.Object3D; progress: number }>();
  const { ribbon, tag } = createRibbonTags({ head, anchorOf, growing, bannedText, paper, soga, ink, seen });

  const clear = () => {
    growing.clear();
    const discardRibbon = (child: THREE.Object3D) => {
      child.removeFromParent();
      const disposeNode = (node: THREE.Object3D) => {
        if (node instanceof THREE.Mesh && node.geometry !== head) node.geometry.dispose();
        if (node instanceof THREE.Sprite) {
          node.material.map?.dispose();
          node.material.dispose();
        }
      };
      child.traverse(disposeNode);
    };
    forEach([...group.children], discardRibbon);
  };

  /** Rebuilds the ribbons when anything changed; ribbons not seen before unroll. */
  const synchronize = (set: RibbonSet) => {
    const key = JSON.stringify(set);
    if (key === seen.key) return;
    const isFresh = set.contract !== seen.contract;
    const before = isFresh ? new Set<string>() : seen.keys;
    clear();
    const createLaidRibbon = (edge: Edge) =>
      ribbon(edge, inks.get(edge[0]) ?? gold, 0.03, { edge: edgeKey(edge) }, !before.has(edgeKey(edge)));
    const laid = map(set.laid, createLaidRibbon);
    const createFixedRibbon = (edge: Edge) => ribbon(edge, gold, 0.042, { edge: edgeKey(edge) }, isFresh);
    const fixed = map(set.fixed, createFixedRibbon);
    const createGhost = (edge: Edge) => ribbon(edge, ghost, 0.024, { ghost: edgeKey(edge) }, false);
    const ghosts = map(set.ghosts, createGhost);
    const tags = spreadTags(map(set.banned, tag), blocked());
    const all = [...fixed, ...laid, ...ghosts, ...tags];
    if (all.length) group.add(...all);
    Object.assign(seen, { key, keys: new Set(map(set.laid, edgeKey)), contract: set.contract });
  };

  const tick = (deltaSeconds: number) => {
    const unrollRibbon = (entry: Entry) => {
      const { geometry, tip } = entry;
      entry.progress = Math.min(1, entry.progress + deltaSeconds / 0.35);
      geometry.setDrawRange(0, Math.floor((geometry.index?.count ?? 0) * entry.progress));
      if (entry.progress < 1) return;
      tip.visible = true;
      growing.delete(entry);
    };
    return growing.forEach(unrollRibbon);
  };

  /** Banned-ribbon tags grow on portrait phones; they are redrawn on the next sync. */
  const setUi = (ui: number) => Object.assign(seen, { ui, key: "" });

  return { group, synchronize, tick, anchorOf, setUi };
}

export type Ribbons = ReturnType<typeof createRibbons>;
