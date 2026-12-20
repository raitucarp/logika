import * as THREE from "three";
import { constant, findIndex, includes, indexOf, omit } from "lodash-es";
import { P, match } from "ts-pattern";
import { slotX, standY, terraceZ, yardSpot } from "./layout";
import { freeSlot, need, openTerraces } from "./rules";
import type { RoundInformation } from "./round";
import type { Scene } from "./scene";
import type { SessionState, Target } from "./state";
import { tagOf } from "./text";
import { fill } from "./text-fill";
import { kindName, shownKind } from "./slip-text";
import type { Labels, Specification } from "./types";
import type { StoneView } from "./stones";
import type { TerraceView } from "./terraces";
import { createSlipView } from "./slip-view";

interface WhenWithStoneInput {
  stone: string;
}

interface WhenWithTerraceInput {
  terrace: number;
}

type InformationFunction = () => RoundInformation;

/**
 * Keeps the hill in step with the session state: where every stone rests,
 * the stone in hand with the comparison tags of the standing stones, the
 * landing rings (hint levels), the lontar and basket slips, the elder's sign
 * and the hover marker.
 */
export function createView(
  specification: Specification,
  labels: Labels,
  scene: Scene,
  information: InformationFunction
) {
  const { hints } = specification;
  const homeOf = ({ specification }: RoundInformation, state: SessionState, id: string): THREE.Vector3 => {
    const { grid } = scene;
    const terrace = state.placed[id];
    if (terrace !== undefined)
      return new THREE.Vector3(
        slotX(grid, state.slots[id] ?? 0, specification.width),
        standY(grid, terrace),
        terraceZ(grid, terrace)
      );
    const spot = yardSpot(grid, findIndex(specification.stones, { id }), specification.stones.length);
    return new THREE.Vector3(spot.x, 0.06, spot.z);
  };

  const synchronizeStones = (round: RoundInformation, state: SessionState) => {
    const held = state.isDone ? null : state.held;
    const synchronizeStone = ({ home, setHeld, setTag }: StoneView, id: string) => {
      home.copy(homeOf(round, state, id));
      setHeld(held === id);
      const tagged = hints && held && id !== held && state.placed[id] !== undefined;
      setTag(tagged && held ? tagOf(labels, need(round.order, id, held)) : null);
    };
    scene.layer.stones.forEach(synchronizeStone);
  };

  /** Hint levels: a ring on the next free slot of every terrace that accepts the stone in hand. */
  const synchronizeRings = (round: RoundInformation, state: SessionState) => {
    const { order, specification } = round;
    const { held } = state;
    const others = omit(state.placed, held ?? "");
    const open =
      held && hints && state.phase === "build" && !state.isDone
        ? openTerraces(order, held, others, specification.terraces, specification.width)
        : [];
    const setRingTerrace = ({ setRing, terrace }: TerraceView) =>
      setRing(includes(open, terrace) ? freeSlot(others, state.slots, terrace, specification.width) : null);
    scene.layer.terraces.forEach(setRingTerrace);
  };
  const { waiting, synchronizeSlips } = createSlipView({ labels, scene });

  const where = (state: SessionState, target: Target): THREE.Vector3 | null => {
    const whenWithStone = ({ stone }: WhenWithStoneInput) =>
      scene.layer.stones
        .get(stone)
        ?.group.position.clone()
        .setY(state.placed[stone] ? standY(scene.grid, state.placed[stone]) : 0.06) ?? null;
    const whenWithTerrace = ({ terrace }: WhenWithTerraceInput) =>
      scene.layer.terraces[terrace - 1]?.anchor.clone() ?? null;
    const whenGong = () => scene.gong.group.position.clone();
    const whenElder = () => scene.elder.group.position.clone();
    return match(target)
      .with({ stone: P.string }, whenWithStone)
      .with({ terrace: P.number }, whenWithTerrace)
      .with({ action: "gong" }, whenGong)
      .with({ elder: true }, whenElder)
      .otherwise(constant(null));
  };

  const synchronizeHover = (round: RoundInformation, state: SessionState) => {
    const { hover } = state;
    const at = hover && !state.isDone ? where(state, hover) : null;
    scene.hover.visible = !!at;
    if (at) scene.hover.position.set(at.x, at.y + 0.03, at.z);
    scene.hover.scale.setScalar(
      match(hover ?? {})
        .with({ terrace: P.number }, constant(1.5))
        .with({ action: "gong" }, { elder: true }, constant(1.6))
        .otherwise(constant(1.1))
    );
    const carvedAt = hover?.basket !== undefined ? indexOf(state.added, hover.basket) : -1;
    scene.lontar.highlight(hover?.slip ?? (carvedAt >= 0 ? round.slips.length + carvedAt : null));
    const waitAt = hover?.basket !== undefined ? indexOf(waiting(round, state), hover.basket) : -1;
    scene.basket.highlight(waitAt >= 0 ? waitAt : null);
  };

  const synchronize = (state: SessionState) => {
    const round = information();
    synchronizeStones(round, state);
    synchronizeRings(round, state);
    synchronizeSlips(round, state);
    synchronizeHover(round, state);
    scene.elder.setSign(
      fill(labels.elderSign, {
        elder: round.specification.elder,
        kind: kindName(labels, shownKind(round, state.phase)),
      })
    );
  };

  return { synchronize };
}

export type View = ReturnType<typeof createView>;
