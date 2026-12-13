import * as THREE from "three";
import { forEach, keyBy } from "lodash-es";
import type { IsoStage } from "../engine/types";
import type { BeadKit } from "./beads";
import { DIE_SECONDS } from "./combat";
import { discard } from "./dispose";
import { SEA_EDGE } from "./frame";
import { type Look, restyle } from "./look";
import type { PathGeo } from "./path";
import { makeUnitModel, type UnitModel } from "./pieces-units";
import { makeSerpentView, type SerpentView } from "./serpent";
import type { Unit } from "./sim-types";

/** Keeps one model per live wanderer in step with the simulation. */

type Entry = { kind: "finite"; model: UnitModel } | { kind: "serpent"; view: SerpentView };

export interface UnitsView {
  sync: (units: Unit[], elapsed: number) => void;
  /** World position of a wanderer's body (for projectiles and floating text). */
  where: (id: number) => THREE.Vector3 | null;
  dispose: () => void;
}

export function createUnitsView(stage: IsoStage, path: PathGeo, kit: BeadKit, look: Look): UnitsView {
  const entries = new Map<number, Entry>();
  const objectOf = (e: Entry) => (e.kind === "finite" ? e.model.group : e.view.group);

  const create = (u: Unit): Entry => {
    const entry: Entry =
      u.kind === "stream"
        ? { kind: "serpent", view: makeSerpentView(u, path, stage.palette, kit) }
        : { kind: "finite", model: makeUnitModel(u, stage.palette, kit) };
    restyle(objectOf(entry), look.text);
    stage.root.add(objectOf(entry));
    entries.set(u.id, entry);
    return entry;
  };

  const place = (u: Unit, e: Entry, elapsed: number) => {
    if (e.kind === "serpent") return e.view.update(u, elapsed);
    const at = path.at(u.s);
    const g = e.model.group;
    const bob = Math.sin(elapsed * 3 + u.id) * 0.05;
    g.position.set(at.x, 0.05 + bob, at.z);
    e.model.sprite.visible = at.x >= SEA_EDGE;
    g.rotation.y = Math.sin(elapsed * 0.8 + u.id) * 0.3;
    g.scale.setScalar(u.dying < 0 ? 1 : Math.max(0.01, 1 - u.dying / DIE_SECONDS));
    e.model.shells.forEach((shell, i) => {
      shell.visible = i < u.hp - 1;
    });
  };

  const sync = (units: Unit[], elapsed: number) => {
    const live = keyBy(units.filter((u) => !u.gone), "id");
    entries.forEach((e, id) => {
      if (live[id]) return;
      discard(objectOf(e));
      entries.delete(id);
    });
    forEach(live, (u) => place(u, entries.get(u.id) ?? create(u), elapsed));
  };

  const where = (id: number) => {
    const e = entries.get(id);
    if (!e) return null;
    const obj = e.kind === "finite" ? e.model.group : e.view.group.children[0];
    return obj.getWorldPosition(new THREE.Vector3()).setY(obj.position.y + 0.35);
  };

  return {
    sync,
    where,
    dispose: () => {
      entries.forEach((e) => discard(objectOf(e)));
      entries.clear();
    },
  };
}
