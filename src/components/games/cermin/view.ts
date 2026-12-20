import * as THREE from "three";
import { constant, includes } from "lodash-es";
import { P, match } from "ts-pattern";
import { freeSpots } from "./edits";
import { cabinetById, exists, has, liveContents, sameTile } from "./hall-world";
import type { SceneHandles } from "./scene";
import type { SessionState, Target } from "./state";
import { setText } from "./text";
import type { Labels, Specification, Tile } from "./types";
import type { CabinetView } from "./cabinet";
import type { makeSpot } from "./fixtures";

interface WhenWithCabOrWithSignInput {
  cab?: string;
  sign?: string;
}

interface WhenWithItemInput {
  item: string;
}

interface WhenWithSpotInput {
  spot: number;
}

type Spot = ReturnType<typeof makeSpot>;

/**
 * Keeps the diorama in step with the session state: which cabinets exist,
 * mirror rings, contents lines with the last verdict, the selection, open
 * pedestals, lamp flames, the hover marker and the catalogue cords.
 */
export function createView(specification: Specification, labels: Labels, scene: SceneHandles) {
  const { cabinets, items, spots, lamp, stone, cords } = scene;
  const { okMark, badMark } = labels;
  const where = (target: Target): THREE.Vector3 | null => {
    const whenWithCabOrWithSign = ({ cab, sign }: WhenWithCabOrWithSignInput) => {
      const id = cab ?? sign ?? "";
      const home: THREE.Vector3 | undefined = cabinets.get(id)?.group.userData.home;
      return home?.clone() ?? null;
    };
    const whenWithItem = ({ item }: WhenWithItemInput) => items.get(item)?.group.position.clone() ?? null;
    const whenWithSpot = ({ spot }: WhenWithSpotInput) => spots[spot]?.group.position.clone() ?? null;
    const whenCheck = () => lamp.group.position.clone();
    const whenDeclare = () => stone.group.position.clone();
    return match(target)
      .with({ cab: P.string }, { sign: P.string }, whenWithCabOrWithSign)
      .with({ item: P.string }, whenWithItem)
      .with({ spot: P.number }, whenWithSpot)
      .with({ action: "check" }, whenCheck)
      .with({ action: "declare" }, whenDeclare)
      .otherwise(constant(null));
  };

  const lineOf = (state: SessionState, id: string) => {
    const mark = match(state.status[id] ?? "none")
      .with("ok", constant(`${okMark} `))
      .with("bad", constant(`${badMark} `))
      .otherwise(constant(""));
    return `${mark}${setText(specification, liveContents(state.world, id), labels)}`;
  };

  const synchronize = (state: SessionState) => {
    const { world } = state;
    const refreshCabinet = ({ setShown, ring, setStatus, setLine, setSelected }: CabinetView, id: string) => {
      setShown(exists(world, id) || includes(state.fading, id));
      ring.visible = has(world, id, id);
      setStatus(state.status[id] ?? "none");
      setLine(lineOf(state, id));
      setSelected(state.selected === id);
    };
    cabinets.forEach(refreshCabinet);
    const isMovable = !!state.selected && !!cabinetById(specification, state.selected)?.movable;
    const open = freeSpots(specification, world);
    const setOpenSpot = ({ setOpen }: Spot, index: number) => {
      const isSameSpot = (tile: Tile) => sameTile(tile, specification.spots?.[index]);
      return setOpen(isMovable && open.some(isSameSpot));
    };
    spots.forEach(setOpenSpot);
    stone.setArmed(!!state.selected);
    lamp.setLeft(state.checksLeft);
    cords.synchronize(world, JSON.stringify([world.contents, world.gone, world.positions]));

    const at = state.hover ? where(state.hover) : null;
    scene.hover.visible = !!at && !state.isDone;
    if (at) scene.hover.position.set(at.x, at.y + 0.04, at.z);
    scene.hover.scale.setScalar(state.hover?.cab || state.hover?.sign ? 1.45 : 1);
  };

  return { synchronize, where };
}

export type View = ReturnType<typeof createView>;
