import * as THREE from "three";
import { constant, includes, indexOf, join, map } from "lodash-es";
import { P, match } from "ts-pattern";
import type { GamePalette } from "../engine";
import { formationIn, type RoundInformation } from "./round";
import { dancersOnRug } from "./formation";
import type { Scene } from "./scene";
import type { SessionState, Target } from "./state";
import { boardText } from "./text";
import type { Labels } from "./types";

interface WhenWithDancerInput {
  dancer: string;
}

interface WhenWithRugInput {
  rug: string;
}

/**
 * Keeps the saf in step with the session state: one sash per seated dancer
 * (fanned out when several share a mat), the chips of who lands on each
 * mat, rolled mats, the rings of witnesses, marks and the called mat, the
 * picked-up dancer, the hover ring and the board. `tick` sways the dancers
 * with the chant and claps their hands on every beat.
 */

const HANDS = new THREE.Vector3(0, 0.52, 0.22);

type InformationFunction = () => RoundInformation;

export function createView(labels: Labels, scene: Scene, palette: GamePalette, information: InformationFunction) {
  const { soga, sage, gold, nila, paperDeep } = palette;
  const { dancerPosition, rugPosition, board, select, layer, dancerInk } = scene;
  const ringOf = (
    state: SessionState,
    { specification }: RoundInformation,
    rug: string,
    called: string | undefined
  ): string | null => {
    if (state.flash && includes(state.flash.rugs, rug)) return state.flash.tone === "bad" ? soga : sage;
    if (called === rug && !state.isDone) return gold;
    const isInMarks = () => includes(state.marks, rug);
    const canReceiveDancer = () => specification.kind === "atur" && state.selected && !includes(state.rolled, rug);
    return match(state)
      .when(isInMarks, constant(nila))
      .when(canReceiveDancer, constant(paperDeep))
      .otherwise(constant(null));
  };

  const where = (target: Target): THREE.Vector3 | null => {
    const whenWithDancer = ({ dancer }: WhenWithDancerInput) => dancerPosition(dancer);
    const whenWithRug = ({ rug }: WhenWithRugInput) => rugPosition(rug);
    return match(target)
      .with({ dancer: P.string }, whenWithDancer)
      .with({ rug: P.string }, whenWithRug)
      .with({ button: "tepuk" }, constant(board.tepuk.group.position))
      .with({ button: "tolak" }, constant(board.tolak.group.position))
      .otherwise(constant(null));
  };

  const synchronizeMarkers = (state: SessionState) => {
    const point = state.hover && !state.isDone ? where(state.hover) : null;
    scene.hover.visible = !!point;
    if (point) scene.hover.position.set(point.x, 0.04, point.z);
    const hasButton = () => state.hover?.button;
    const hasRug = () => state.hover?.rug;
    scene.hover.scale.setScalar(
      match(state).when(hasButton, constant(1.4)).when(hasRug, constant(1.15)).otherwise(constant(1))
    );
    const otherPoint = state.selected ? dancerPosition(state.selected) : null;
    select.visible = !!otherPoint;
    if (otherPoint) select.position.set(otherPoint.x, 0.03, otherPoint.z);
    board.tepuk.setHot(state.hover?.button === "tepuk");
    board.tolak.setHot(state.hover?.button === "tolak");
  };

  const synchronize = (state: SessionState) => {
    const round = information();
    const formation = formationIn(round, state);
    const called = round.specification.kind === "balik" ? formation.rugs[state.answered] : undefined;
    const answered = round.specification.kind === "balik" ? formation.rugs.slice(0, state.answered) : [];
    const refreshRug = (rug: string) => {
      const material = layer.rugs.get(rug);
      const who = dancersOnRug({ ...formation, rugs: round.specification.rugs }, rug);
      material?.setRolled(includes(state.rolled, rug));
      material?.setChip(join(map(who, round.tag), " "));
      material?.setRing(ringOf(state, round, rug, called));
    };
    round.specification.rugs.forEach(refreshRug);
    const drawDancerSash = (dancer: string) => {
      const rug = state.assign[dancer];
      const from = dancerPosition(dancer);
      const to = rug ? rugPosition(rug) : null;
      const sash = layer.sashes.get(dancer);
      if (!from || !to || !sash) return sash?.set(null);
      const crowd = dancersOnRug({ ...formation, rugs: round.specification.rugs }, rug);
      const spread = (indexOf(crowd, dancer) - (crowd.length - 1) / 2) * 0.24;
      sash.set({
        from: from.clone().add(HANDS),
        to: to.clone().add(new THREE.Vector3(spread, 0.08, 0)),
        color: dancerInk[dancer] ?? soga,
        isBold: state.selected === dancer || includes(answered, rug),
      });
    };
    round.specification.dancers.forEach(drawDancerSash);
    const text = boardText(round, labels, formation, state.answered);
    board.setText([text.title, text.sub, text.count]);
    synchronizeMarkers(state);
  };

  const seen = { beat: -1 };
  /** Sway and claps from the chant's beat; the board strip fills over the bar. */
  const tick = (deltaSeconds: number, state: SessionState) => {
    const round = information();
    const { beat } = state;
    const whole = Math.floor(beat);
    board.setBar(beat / round.specification.beats, whole !== seen.beat);
    seen.beat = whole;
    const clap = Math.max(0, 1 - (beat - whole) * 4);
    const poseDancer = (dancer: string, index: number) => {
      const lean = Math.sin(beat * Math.PI) * 0.12 * (index % 2 ? 1 : -1);
      layer.dancers.get(dancer)?.pose(state.isDone ? 0 : lean, clap, state.selected === dancer, deltaSeconds);
    };
    round.specification.dancers.forEach(poseDancer);
  };

  return { synchronize, synchronizeMarkers, tick };
}

export type View = ReturnType<typeof createView>;
