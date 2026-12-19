import * as THREE from "three";
import { flatMap, forEach, join, tail } from "lodash-es";
import { makeRisoMaterial } from "../engine";
import type { GamePalette } from "../engine";
import { journey } from "./paths";
import type { Plan } from "./plan";
import type { Station } from "./station";

interface RouteViewHeld {
  key: string;
  strips: THREE.Object3D[];
}

/**
 * The chosen order's line drawn on the walkway: a gold strip from the jetty
 * through each station in visiting order to the house (or the pot), and on
 * each station a chip with its step numbers ("1", "2 · 3" when visited
 * twice). The first click is step 1: the innermost function of g ∘ f.
 */
export function createRouteView(plan: Plan, palette: GamePalette, stations: Record<string, Station>) {
  const { gold } = palette;
  const group = new THREE.Group();
  const material = makeRisoMaterial({ color: gold, emissive: gold, emissiveIntensity: 0.35, halftone: 0.1 });
  const held: RouteViewHeld = { key: "", strips: [] };

  const strip = (point: THREE.Vector3, otherPoint: THREE.Vector3) => {
    const length = point.distanceTo(otherPoint);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, length + 0.12), material);
    mesh.position.copy(point).add(otherPoint).multiplyScalar(0.5).setY(0.03);
    mesh.lookAt(new THREE.Vector3(otherPoint.x, 0.03, otherPoint.z));
    return mesh;
  };

  /** Draws the line (route in visiting order; pot when the end is known). */
  const show = (route: string[], pot: string | null) => {
    const key = join([...route, pot ?? ""], "|");
    if (key === held.key) return;
    held.key = key;
    held.strips.forEach((strip) => {
      strip.removeFromParent();
      if (strip instanceof THREE.Mesh) strip.geometry.dispose();
    });
    const legs = route.length ? journey(plan, route, pot) : [];
    held.strips = flatMap(legs, (pts) => flatMap(tail(pts), (point, index) => (point.distanceTo(pts[index]) > 0.01 ? [strip(pts[index], point)] : [])));
    if (held.strips.length) group.add(...held.strips);
    forEach(stations, ({ setChip }, id) => {
      const steps = flatMap(route, (r, index) => (r === id ? [String(index + 1)] : []));
      setChip(join(steps, " · "));
    });
  };

  return { group, show };
}

export type RouteView = ReturnType<typeof createRouteView>;
