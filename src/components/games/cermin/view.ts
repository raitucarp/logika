import * as THREE from "three";
import { includes } from "lodash-es";
import { P, match } from "ts-pattern";
import { freeSpots } from "./edits";
import { cabinetById, exists, has, liveContents, sameTile } from "./rules";
import type { SceneHandles } from "./scene";
import type { SessionState, Target } from "./state";
import { setText } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Keeps the diorama in step with the session state: which cabinets exist,
 * mirror rings, contents lines with the last verdict, the selection, open
 * pedestals, lamp flames, the hover marker and the catalogue cords.
 */
export function createView(spec: Spec, labels: Labels, scene: SceneHandles) {
  const { cabinets, items, spots, lamp, stone, cords } = scene;
  const { okMark, badMark } = labels;
  const where = (target: Target): THREE.Vector3 | null =>
    match(target)
      .with({ cab: P.string }, { sign: P.string }, ({ cab, sign }) => {
        const id = cab ?? sign ?? "";
        const home: THREE.Vector3 | undefined = cabinets.get(id)?.group.userData.home;
        return home?.clone() ?? null;
      })
      .with({ item: P.string }, ({ item }) => items.get(item)?.group.position.clone() ?? null)
      .with({ spot: P.number }, ({ spot }) => spots[spot]?.group.position.clone() ?? null)
      .with({ action: "check" }, () => lamp.group.position.clone())
      .with({ action: "declare" }, () => stone.group.position.clone())
      .otherwise(() => null);

  const lineOf = (state: SessionState, id: string) => {
    const mark = match(state.status[id] ?? "none")
      .with("ok", () => `${okMark} `)
      .with("bad", () => `${badMark} `)
      .otherwise(() => "");
    return `${mark}${setText(spec, liveContents(state.world, id), labels)}`;
  };

  const sync = (state: SessionState) => {
    const { world } = state;
    cabinets.forEach(({ setShown, ring, setStatus, setLine, setSelected }, id) => {
      setShown(exists(world, id) || includes(state.fading, id));
      ring.visible = has(world, id, id);
      setStatus(state.status[id] ?? "none");
      setLine(lineOf(state, id));
      setSelected(state.selected === id);
    });
    const isMovable = !!state.selected && !!cabinetById(spec, state.selected)?.movable;
    const open = freeSpots(spec, world);
    spots.forEach(({ setOpen }, index) => setOpen(isMovable && open.some((tile) => sameTile(tile, spec.spots?.[index]))));
    stone.setArmed(!!state.selected);
    lamp.setLeft(state.checksLeft);
    cords.sync(world, JSON.stringify([world.contents, world.gone, world.pos]));

    const at = state.hover ? where(state.hover) : null;
    scene.hover.visible = !!at && !state.isDone;
    if (at) scene.hover.position.set(at.x, at.y + 0.04, at.z);
    scene.hover.scale.setScalar(state.hover?.cab || state.hover?.sign ? 1.45 : 1);
  };

  return { sync, where };
}

export type View = ReturnType<typeof createView>;
