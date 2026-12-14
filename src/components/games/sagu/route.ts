import * as THREE from "three";
import { flatMap, forEach, join, tail } from "lodash-es";
import { makeRisoMaterial } from "../engine";
import type { GamePalette } from "../engine";
import { journey } from "./paths";
import type { Plan } from "./plan";
import type { Station } from "./station";

/**
 * The chosen order's line drawn on the walkway: a gold strip from the jetty
 * through each station in visiting order to the house (or the pot), and on
 * each station a chip with its step numbers ("1", "2 · 3" when visited
 * twice). The first click is step 1: the innermost function of g ∘ f.
 */
export function createRouteView(plan: Plan, palette: GamePalette, stations: Record<string, Station>) {
  const group = new THREE.Group();
  const mat = makeRisoMaterial({ color: palette.gold, emissive: palette.gold, emissiveIntensity: 0.35, halftone: 0.1 });
  const held = { key: "", strips: [] as THREE.Object3D[] };

  const strip = (a: THREE.Vector3, b: THREE.Vector3) => {
    const len = a.distanceTo(b);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, len + 0.12), mat);
    m.position.copy(a).add(b).multiplyScalar(0.5).setY(0.03);
    m.lookAt(new THREE.Vector3(b.x, 0.03, b.z));
    return m;
  };

  /** Draws the line (route in visiting order; pot when the end is known). */
  const show = (route: string[], pot: string | null) => {
    const key = join([...route, pot ?? ""], "|");
    if (key === held.key) return;
    held.key = key;
    held.strips.forEach((m) => {
      m.removeFromParent();
      if (m instanceof THREE.Mesh) m.geometry.dispose();
    });
    const legs = route.length ? journey(plan, route, pot) : [];
    held.strips = flatMap(legs, (pts) => flatMap(tail(pts), (p, i) => (p.distanceTo(pts[i]) > 0.01 ? [strip(pts[i], p)] : [])));
    if (held.strips.length) group.add(...held.strips);
    forEach(stations, (st, id) => {
      const steps = flatMap(route, (r, i) => (r === id ? [String(i + 1)] : []));
      st.setChip(join(steps, " · "));
    });
  };

  return { group, show };
}

export type RouteView = ReturnType<typeof createRouteView>;
