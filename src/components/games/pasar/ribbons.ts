import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { makeRisoMaterial, makeTextSprite, pickable } from "../engine";
import type { GamePalette } from "../engine";
import type { ScreenBox } from "./frame";
import { edgeKey } from "./rules";
import { ANCHOR_Y, LOOP_Y } from "./stall";
import { spreadTags, type TagSpot } from "./tags";
import type { Edge, Spec } from "./types";

/**
 * Trade ribbons on the water: an arched ribbon with an arrowhead for x→y
 * (each direction bows to its own side, so a→b and b→a never overlap), a
 * ring around the roof for the loop x→x, gold guild ribbons, faint "owed"
 * ribbons for obligations and red tags for forbidden ribbons (kept off the
 * stalls, letters and fixtures `blocked` lists). New ribbons
 * unroll from their stall.
 */

const UP = new THREE.Vector3(0, 1, 0);
const LOOP_R = 0.47;
const LOOP_ARC = Math.PI * 1.72;

/** Arc from stall a to stall b, bowed to the right of its direction. */
export function curveOf(a: THREE.Vector3, b: THREE.Vector3) {
  const flat = b.clone().sub(a).setY(0);
  const len = flat.length();
  const dir = flat.normalize();
  const side = new THREE.Vector3(-dir.z, 0, dir.x);
  const start = a.clone().addScaledVector(side, 0.12).addScaledVector(dir, 0.2);
  const end = b.clone().addScaledVector(side, 0.12).addScaledVector(dir, -0.24);
  const mid = start
    .clone()
    .lerp(end, 0.5)
    .addScaledVector(side, 0.22 + len * 0.05)
    .setY(ANCHOR_Y + 0.4 + len * 0.12);
  return new THREE.QuadraticBezierCurve3(start, mid, end);
}

export interface RibbonSet {
  laid: Edge[];
  fixed: Edge[];
  ghosts: Edge[];
  banned: Edge[];
  contract: number;
}

export function createRibbons(root: THREE.Group, spec: Spec, palette: GamePalette, colorOf: (id: string) => string, bannedText: (e: Edge) => string, blocked: () => ScreenBox[]) {
  const group = new THREE.Group();
  root.add(group);
  const head = new THREE.ConeGeometry(0.08, 0.22, 8);
  const inks = new Map(map(spec.stalls, (s) => [s.id, makeRisoMaterial({ color: colorOf(s.id), emissive: colorOf(s.id), emissiveIntensity: 0.3, halftone: 0.15 })] as const));
  const gold = makeRisoMaterial({ color: palette.gold, emissive: palette.gold, emissiveIntensity: 0.4, metalness: 0.3, halftone: 0.1 });
  const ghost = new THREE.MeshBasicMaterial({ color: palette.inkSoft, transparent: true, opacity: 0.34, depthWrite: false });
  const anchorOf = (id: string) => {
    const at = spec.stalls.find((s) => s.id === id)?.at ?? [0, 0];
    return new THREE.Vector3(at[0], ANCHOR_Y, at[1]);
  };
  const seen = { key: "", keys: new Set<string>(), contract: -1, ui: 1 };
  const growing = new Set<{ geo: THREE.BufferGeometry; tip: THREE.Object3D; t: number }>();

  const tipAt = (material: THREE.Material, at: THREE.Vector3, tangent: THREE.Vector3) => {
    const tip = new THREE.Mesh(head, material);
    tip.position.copy(at);
    tip.quaternion.setFromUnitVectors(UP, tangent.normalize());
    return tip;
  };

  const ribbon = (e: Edge, material: THREE.Material, radius: number, data: Record<string, unknown>, grow: boolean) => {
    const holder = pickable(new THREE.Group(), data);
    const [x, y] = e;
    const loop = x === y;
    const curve = loop ? null : curveOf(anchorOf(x), anchorOf(y));
    const geo = loop ? new THREE.TorusGeometry(LOOP_R, radius, 6, 40, LOOP_ARC) : new THREE.TubeGeometry(curve ?? undefined, 36, radius, 6, false);
    const tube = new THREE.Mesh(geo, material);
    const base = anchorOf(x).setY(LOOP_Y);
    const tip = loop
      ? tipAt(material, base.clone().add(new THREE.Vector3(Math.cos(LOOP_ARC), 0, -Math.sin(LOOP_ARC)).multiplyScalar(LOOP_R)), new THREE.Vector3(-Math.sin(LOOP_ARC), 0, -Math.cos(LOOP_ARC)))
      : tipAt(material, curve?.getPoint(1) ?? base, curve?.getTangent(1) ?? UP.clone());
    if (loop) {
      tube.rotation.x = -Math.PI / 2;
      tube.position.copy(base);
    }
    holder.add(tube, tip);
    if (grow) {
      geo.setDrawRange(0, 0);
      tip.visible = false;
      growing.add({ geo, tip, t: 0 });
    }
    return holder;
  };

  const tag = (e: Edge): TagSpot => {
    const sprite = makeTextSprite(bannedText(e), { color: palette.paper, background: palette.soga, border: palette.ink, size: 0.4 * seen.ui });
    sprite.renderOrder = 6;
    sprite.material.depthTest = false;
    return { sprite, path: e[0] === e[1] ? null : curveOf(anchorOf(e[0]), anchorOf(e[1])), at: anchorOf(e[0]).setY(LOOP_Y + 0.1) };
  };

  const clear = () => {
    growing.clear();
    forEach([...group.children], (child) => {
      child.removeFromParent();
      child.traverse((o) => {
        if (o instanceof THREE.Mesh && o.geometry !== head) o.geometry.dispose();
        if (o instanceof THREE.Sprite) {
          o.material.map?.dispose();
          o.material.dispose();
        }
      });
    });
  };

  /** Rebuilds the ribbons when anything changed; ribbons not seen before unroll. */
  const sync = (set: RibbonSet) => {
    const key = JSON.stringify(set);
    if (key === seen.key) return;
    const fresh = set.contract !== seen.contract;
    const before = fresh ? new Set<string>() : seen.keys;
    clear();
    const laid = map(set.laid, (e) => ribbon(e, inks.get(e[0]) ?? gold, 0.03, { edge: edgeKey(e) }, !before.has(edgeKey(e))));
    const fixed = map(set.fixed, (e) => ribbon(e, gold, 0.042, { edge: edgeKey(e) }, fresh));
    const ghosts = map(set.ghosts, (e) => ribbon(e, ghost, 0.024, { ghost: edgeKey(e) }, false));
    const tags = spreadTags(map(set.banned, tag), blocked());
    const all = [...fixed, ...laid, ...ghosts, ...tags];
    if (all.length) group.add(...all);
    Object.assign(seen, { key, keys: new Set(map(set.laid, edgeKey)), contract: set.contract });
  };

  const tick = (dt: number) =>
    growing.forEach((g) => {
      g.t = Math.min(1, g.t + dt / 0.35);
      g.geo.setDrawRange(0, Math.floor((g.geo.index?.count ?? 0) * g.t));
      if (g.t < 1) return;
      g.tip.visible = true;
      growing.delete(g);
    });

  /** Banned-ribbon tags grow on portrait phones; they are redrawn on the next sync. */
  const setUi = (ui: number) => Object.assign(seen, { ui, key: "" });

  return { group, sync, tick, anchorOf, setUi };
}

export type Ribbons = ReturnType<typeof createRibbons>;
