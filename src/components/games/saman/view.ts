import * as THREE from "three";
import { includes, indexOf, join, map } from "lodash-es";
import { P, match } from "ts-pattern";
import type { GamePalette } from "../engine";
import { formationIn, type RoundInfo } from "./round";
import { onMat } from "./rules";
import type { Scene } from "./scene";
import type { SessionState, Target } from "./state";
import { boardText } from "./text";
import type { Labels } from "./types";

/**
 * Keeps the saf in step with the session state: one sash per seated dancer
 * (fanned out when several share a mat), the chips of who lands on each
 * mat, rolled mats, the rings of witnesses, marks and the called mat, the
 * picked-up dancer, the hover ring and the board. `tick` sways the dancers
 * with the chant and claps their hands on every beat.
 */

const HANDS = new THREE.Vector3(0, 0.52, 0.22);

export function createView(labels: Labels, scene: Scene, palette: GamePalette, info: () => RoundInfo) {
  const { soga, sage, gold, nila, paperDeep } = palette;
  const { dancerPos, matPos, board, select, layer, dancerInk } = scene;
  const ringOf = (state: SessionState, { spec }: RoundInfo, m: string, called: string | undefined): string | null => {
    if (state.flash && includes(state.flash.mats, m)) return state.flash.tone === "bad" ? soga : sage;
    if (called === m && !state.isDone) return gold;
    return match(state)
      .when(() => includes(state.marks, m), () => nila)
      .when(() => spec.kind === "atur" && state.selected && !includes(state.rolled, m), () => paperDeep)
      .otherwise(() => null);
  };

  const where = (target: Target): THREE.Vector3 | null =>
    match(target)
      .with({ dancer: P.string }, ({ dancer }) => dancerPos(dancer))
      .with({ mat: P.string }, ({ mat }) => matPos(mat))
      .with({ button: "tepuk" }, () => board.tepuk.group.position)
      .with({ button: "tolak" }, () => board.tolak.group.position)
      .otherwise(() => null);

  const syncMarkers = (state: SessionState) => {
    const point = state.hover && !state.isDone ? where(state.hover) : null;
    scene.hover.visible = !!point;
    if (point) scene.hover.position.set(point.x, 0.04, point.z);
    scene.hover.scale.setScalar(match(state)
      .when(() => state.hover?.button, () => 1.4)
      .when(() => state.hover?.mat, () => 1.15)
      .otherwise(() => 1));
    const otherPoint = state.selected ? dancerPos(state.selected) : null;
    select.visible = !!otherPoint;
    if (otherPoint) select.position.set(otherPoint.x, 0.03, otherPoint.z);
    board.tepuk.setHot(state.hover?.button === "tepuk");
    board.tolak.setHot(state.hover?.button === "tolak");
  };

  const sync = (state: SessionState) => {
    const round = info();
    const formation = formationIn(round, state);
    const called = round.spec.kind === "balik" ? formation.mats[state.answered] : undefined;
    const answered = round.spec.kind === "balik" ? formation.mats.slice(0, state.answered) : [];
    round.spec.mats.forEach((eachMat) => {
      const mat = layer.mats.get(eachMat);
      const who = onMat({ ...formation, mats: round.spec.mats }, eachMat);
      mat?.setRolled(includes(state.rolled, eachMat));
      mat?.setChip(join(map(who, round.tag), " "));
      mat?.setRing(ringOf(state, round, eachMat, called));
    });
    round.spec.dancers.forEach((dancer) => {
      const m = state.assign[dancer];
      const from = dancerPos(dancer);
      const to = m ? matPos(m) : null;
      const sash = layer.sashes.get(dancer);
      if (!from || !to || !sash) return sash?.set(null);
      const crowd = onMat({ ...formation, mats: round.spec.mats }, m);
      const spread = (indexOf(crowd, dancer) - (crowd.length - 1) / 2) * 0.24;
      sash.set({
        from: from.clone().add(HANDS),
        to: to.clone().add(new THREE.Vector3(spread, 0.08, 0)),
        color: dancerInk[dancer] ?? soga,
        isBold: state.selected === dancer || includes(answered, m),
      });
    });
    const text = boardText(round, labels, formation, state.answered);
    board.setText([text.title, text.sub, text.count]);
    syncMarkers(state);
  };

  const seen = { beat: -1 };
  /** Sway and claps from the chant's beat; the board strip fills over the bar. */
  const tick = (deltaSeconds: number, state: SessionState) => {
    const round = info();
    const { beat } = state;
    const whole = Math.floor(beat);
    board.setBar(beat / round.spec.beats, whole !== seen.beat);
    seen.beat = whole;
    const clap = Math.max(0, 1 - (beat - whole) * 4);
    round.spec.dancers.forEach((dancer, index) => {
      const lean = Math.sin(beat * Math.PI) * 0.12 * (index % 2 ? 1 : -1);
      layer.dancers.get(dancer)?.pose(state.isDone ? 0 : lean, clap, state.selected === dancer, deltaSeconds);
    });
  };

  return { sync, syncMarkers, tick };
}

export type View = ReturnType<typeof createView>;
