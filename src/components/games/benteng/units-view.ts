import * as THREE from "three";
import { forEach, keyBy } from "lodash-es";
import type { IsometricStage } from "../engine/types";
import type { BeadKit } from "./beads";
import { DIE_SECONDS } from "./combat";
import { discard } from "./dispose";
import { SEA_EDGE } from "./frame";
import { type Look, restyle } from "./look";
import type { PathGeometry } from "./path";
import { makeUnitModel, type UnitModel } from "./pieces-units";
import { makeSerpentView, type SerpentView } from "./serpent";
import type { Unit } from "./simulation-types";

/** Keeps one model per live wanderer in step with the simulation. */

type Entry =
  { readonly kind: "finite"; readonly model: UnitModel } | { readonly kind: "serpent"; readonly view: SerpentView };

export interface UnitsView {
  readonly synchronize: (units: Unit[], elapsed: number) => void;
  /** World position of a wanderer's body (for projectiles and floating text). */
  readonly where: (id: number) => THREE.Vector3 | null;
  readonly dispose: () => void;
}

export function createUnitsView(stage: IsometricStage, path: PathGeometry, kit: BeadKit, look: Look): UnitsView {
  const { palette, root } = stage;
  const entries = new Map<number, Entry>();
  const objectOf = (entry: Entry) => (entry.kind === "finite" ? entry.model.group : entry.view.group);

  const create = (unit: Unit): Entry => {
    const { kind, id } = unit;
    const entry: Entry =
      kind === "stream"
        ? { kind: "serpent", view: makeSerpentView(unit, path, palette, kit) }
        : { kind: "finite", model: makeUnitModel(unit, palette, kit) };
    restyle(objectOf(entry), look.text);
    root.add(objectOf(entry));
    entries.set(id, entry);
    return entry;
  };

  const place = (unit: Unit, entry: Entry, elapsed: number) => {
    const { id } = unit;
    if (entry.kind === "serpent") return entry.view.update(unit, elapsed);
    const at = path.at(unit.distance);
    const { group } = entry.model;
    const bob = Math.sin(elapsed * 3 + id) * 0.05;
    group.position.set(at.x, 0.05 + bob, at.z);
    entry.model.sprite.visible = at.x >= SEA_EDGE;
    group.rotation.y = Math.sin(elapsed * 0.8 + id) * 0.3;
    group.scale.setScalar(unit.dying < 0 ? 1 : Math.max(0.01, 1 - unit.dying / DIE_SECONDS));
    const setShellVisible = (shell: THREE.Object3D, index: number) => {
      shell.visible = index < unit.health - 1;
    };
    entry.model.shells.forEach(setShellVisible);
  };

  const synchronize = (units: Unit[], elapsed: number) => {
    const isNotGone = ({ isGone }: Unit) => !isGone;
    const live = keyBy(units.filter(isNotGone), "id");
    const discardGoneUnit = (entry: Entry, id: number) => {
      if (live[id]) return;
      discard(objectOf(entry));
      entries.delete(id);
    };
    entries.forEach(discardGoneUnit);
    const placeUnit = (unit: Unit) => place(unit, entries.get(unit.id) ?? create(unit), elapsed);
    forEach(live, placeUnit);
  };

  const where = (id: number) => {
    const entry = entries.get(id);
    if (!entry) return null;
    const node = entry.kind === "finite" ? entry.model.group : entry.view.group.children[0];
    return node.getWorldPosition(new THREE.Vector3()).setY(node.position.y + 0.35);
  };

  return {
    synchronize,
    where,
    dispose: () => {
      const discardUnitView = (entry: Entry) => discard(objectOf(entry));
      entries.forEach(discardUnitView);
      entries.clear();
    },
  };
}
