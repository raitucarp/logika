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

const discardStrip = (strip: THREE.Object3D) => {
  strip.removeFromParent();
  if (strip instanceof THREE.Mesh) strip.geometry.dispose();
};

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
    held.strips.forEach(discardStrip);
    const legs = route.length ? journey(plan, route, pot) : [];
    const createLegStrips = (points: THREE.Vector3[]) => {
      const createStrip = (point: THREE.Vector3, index: number) =>
        point.distanceTo(points[index]) > 0.01 ? [strip(points[index], point)] : [];
      return flatMap(tail(points), createStrip);
    };
    held.strips = flatMap(legs, createLegStrips);
    if (held.strips.length) group.add(...held.strips);
    const labelStationSteps = ({ setChip }: Station, id: string) => {
      const createStep = (stationId: string, index: number) => (stationId === id ? [String(index + 1)] : []);
      const steps = flatMap(route, createStep);
      setChip(join(steps, " · "));
    };
    forEach(stations, labelStationSteps);
  };

  return { group, show };
}

export type RouteView = ReturnType<typeof createRouteView>;
