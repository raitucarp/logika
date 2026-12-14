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
  const ringOf = (state: SessionState, r: RoundInfo, m: string, called: string | undefined): string | null => {
    if (state.flash && includes(state.flash.mats, m)) return state.flash.tone === "bad" ? palette.soga : palette.sage;
    if (called === m && !state.done) return palette.gold;
    return includes(state.marks, m) ? palette.nila : r.spec.kind === "atur" && state.selected && !includes(state.rolled, m) ? palette.paperDeep : null;
  };

  const where = (t: Target): THREE.Vector3 | null =>
    match(t)
      .with({ dancer: P.string }, ({ dancer }) => scene.dancerPos(dancer))
      .with({ mat: P.string }, ({ mat }) => scene.matPos(mat))
      .with({ button: "tepuk" }, () => scene.board.tepuk.group.position)
      .with({ button: "tolak" }, () => scene.board.tolak.group.position)
      .otherwise(() => null);

  const syncMarkers = (state: SessionState) => {
    const h = state.hover && !state.done ? where(state.hover) : null;
    scene.hover.visible = !!h;
    if (h) scene.hover.position.set(h.x, 0.04, h.z);
    scene.hover.scale.setScalar(state.hover?.button ? 1.4 : state.hover?.mat ? 1.15 : 1);
    const s = state.selected ? scene.dancerPos(state.selected) : null;
    scene.select.visible = !!s;
    if (s) scene.select.position.set(s.x, 0.03, s.z);
    scene.board.tepuk.setHot(state.hover?.button === "tepuk");
    scene.board.tolak.setHot(state.hover?.button === "tolak");
  };

  const sync = (state: SessionState) => {
    const r = info();
    const f = formationIn(r, state);
    const called = r.spec.kind === "balik" ? f.mats[state.answered] : undefined;
    const answered = r.spec.kind === "balik" ? f.mats.slice(0, state.answered) : [];
    r.spec.mats.forEach((m) => {
      const mat = scene.layer.mats.get(m);
      const who = onMat({ ...f, mats: r.spec.mats }, m);
      mat?.setRolled(includes(state.rolled, m));
      mat?.setChip(join(map(who, r.tag), " "));
      mat?.setRing(ringOf(state, r, m, called));
    });
    r.spec.dancers.forEach((d) => {
      const m = state.assign[d];
      const from = scene.dancerPos(d);
      const to = m ? scene.matPos(m) : null;
      const sash = scene.layer.sashes.get(d);
      if (!from || !to || !sash) return sash?.set(null);
      const crowd = onMat({ ...f, mats: r.spec.mats }, m);
      const spread = (indexOf(crowd, d) - (crowd.length - 1) / 2) * 0.24;
      sash.set({
        from: from.clone().add(HANDS),
        to: to.clone().add(new THREE.Vector3(spread, 0.08, 0)),
        color: scene.dancerInk[d] ?? palette.soga,
        bold: state.selected === d || includes(answered, m),
      });
    });
    const text = boardText(r, labels, f, state.answered);
    scene.board.setText([text.title, text.sub, text.count]);
    syncMarkers(state);
  };

  const seen = { beat: -1 };
  /** Sway and claps from the chant's beat; the board strip fills over the bar. */
  const tick = (dt: number, state: SessionState) => {
    const r = info();
    const beat = state.beat;
    const whole = Math.floor(beat);
    scene.board.setBar(beat / r.spec.beats, whole !== seen.beat);
    seen.beat = whole;
    const clap = Math.max(0, 1 - (beat - whole) * 4);
    r.spec.dancers.forEach((d, i) => {
      const lean = Math.sin(beat * Math.PI) * 0.12 * (i % 2 ? 1 : -1);
      scene.layer.dancers.get(d)?.pose(state.done ? 0 : lean, clap, state.selected === d, dt);
    });
  };

  return { sync, syncMarkers, tick };
}

export type View = ReturnType<typeof createView>;
