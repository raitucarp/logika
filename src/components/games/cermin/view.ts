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
  const where = (t: Target): THREE.Vector3 | null =>
    match(t)
      .with({ cab: P.string }, { sign: P.string }, (x) => {
        const id = x.cab ?? x.sign ?? "";
        return (scene.cabinets.get(id)?.group.userData.home as THREE.Vector3 | undefined)?.clone() ?? null;
      })
      .with({ item: P.string }, ({ item }) => scene.items.get(item)?.group.position.clone() ?? null)
      .with({ spot: P.number }, ({ spot }) => scene.spots[spot]?.group.position.clone() ?? null)
      .with({ action: "check" }, () => scene.lamp.group.position.clone())
      .with({ action: "declare" }, () => scene.stone.group.position.clone())
      .otherwise(() => null);

  const lineOf = (state: SessionState, id: string) => {
    const mark = match(state.status[id] ?? "none")
      .with("ok", () => `${labels.okMark} `)
      .with("bad", () => `${labels.badMark} `)
      .otherwise(() => "");
    return `${mark}${setText(spec, liveContents(state.world, id), labels)}`;
  };

  const sync = (state: SessionState) => {
    const { world } = state;
    scene.cabinets.forEach((view, id) => {
      view.group.visible = exists(world, id) || includes(state.fading, id);
      view.ring.visible = has(world, id, id);
      view.setStatus(state.status[id] ?? "none");
      view.setLine(lineOf(state, id));
      view.setSelected(state.selected === id);
    });
    const movable = !!state.selected && !!cabinetById(spec, state.selected)?.movable;
    const open = freeSpots(spec, world);
    scene.spots.forEach((s, i) => s.setOpen(movable && open.some((t) => sameTile(t, spec.spots?.[i]))));
    scene.stone.setArmed(!!state.selected);
    scene.lamp.setLeft(state.checksLeft);
    scene.cords.sync(world, JSON.stringify([world.contents, world.gone, world.pos]));

    const at = state.hover ? where(state.hover) : null;
    scene.hover.visible = !!at && !state.done;
    if (at) scene.hover.position.set(at.x, at.y + 0.04, at.z);
    scene.hover.scale.setScalar(state.hover?.cab || state.hover?.sign ? 1.45 : 1);
  };

  return { sync, where };
}

export type View = ReturnType<typeof createView>;
