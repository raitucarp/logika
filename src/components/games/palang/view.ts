import { includes, range, some } from "lodash-es";
import { match } from "ts-pattern";
import type { HeadLook } from "./houses";
import type { PlaqueLook } from "./plaques";
import { mismatches, trapOf } from "./rules";
import type { SlipLook } from "./rows";
import type { Scene } from "./scene";
import type { Option, SessionState } from "./state";
import { fill, tagOf } from "./text";
import { optionText, signText } from "./words";
import type { Labels, Spec, Step } from "./types";

/**
 * Keeps the square in step with the session state: the tags over the
 * columns, every list's slips (seen, unseen, flashing), the claimed row, Ā
 * (or D), the glowing lane, the plaques with their sign and the hover ring.
 */
export function createView(spec: Spec, labels: Labels, scene: Scene) {
  const t = (x: number) => tagOf(spec.tags, x);
  const step = (state: SessionState): Step => spec.steps[state.step] ?? spec.steps[0];
  const flashed = (state: SessionState, r: number, c: number): SlipLook | null =>
    state.flash && some(state.flash.cells, ([a, b]) => a === r && b === c) ? (state.flash.tone === "good" ? "same" : "differ") : null;
  /** The row being tried or claimed, whose differences from Ā are shown. */
  const focus = (state: SessionState, s: Step) => (s.kind === "coba" || (s.kind === "tuding" && state.unmasked) ? state.claim : null);
  const valueLook = (v: boolean | null, c: number): [SlipLook, string] =>
    v === null ? ["unknown", labels.cellUnknown] : v ? ["in", t(c)] : ["out", labels.cellOut];

  const syncRows = (state: SessionState, s: Step) => {
    const f = focus(state, s);
    const odd = f === null || f < 0 ? [] : mismatches(state.truth, f);
    scene.rows().forEach((row, r) => {
      const claimed = state.claim === r;
      const look = claimed ? (state.unmasked ? "unmasked" : "claim") : "plain";
      row.setName(fill(claimed ? (state.unmasked ? labels.unmaskName : labels.claimName) : labels.rowName, { h: t(r) }), look);
      row.setBody(look);
      row.slips.forEach((slip, c) => {
        const [base, text] = valueLook(state.known[r]?.[c] ?? null, c);
        const diff = f === r && (s.kind === "coba" || c === f) ? (includes(odd, c) ? "differ" : "same") : null;
        slip.set(flashed(state, r, c) ?? diff ?? base, text);
      });
    });
  };

  const syncGhost = () => {
    const ghost = scene.layer.board?.ghost;
    ghost?.setName(labels.dotsDown, "ghost");
    ghost?.setBody("ghost");
    ghost?.slips.forEach((slip) => slip.set("ghost", ""));
  };

  const syncCounter = (state: SessionState, s: Step) => {
    const counter = scene.layer.board?.counter;
    if (!counter) return;
    const f = focus(state, s);
    const odd = f === null || f < 0 ? [] : mismatches(state.truth, f);
    counter.setName(s.kind === "jebak" ? labels.dName : labels.abarName, "abar");
    counter.setBody("abar");
    counter.slips.forEach((slip, c) => {
      const v = s.kind === "jebak" ? includes(state.dSet, c) : state.diag[c] === null ? null : !state.diag[c];
      const [base, text] = valueLook(v, c);
      const diff = f !== null && f >= 0 && (s.kind === "coba" || c === f) ? (includes(odd, c) ? "differ" : "same") : null;
      slip.set(flashed(state, -1, c) ?? diff ?? base, s.kind === "jebak" && !v ? labels.cellOut : text);
    });
  };

  const plaqueLook = (state: SessionState, s: Step, o: Option, m: number): PlaqueLook => {
    if (includes(state.tried, m)) return "bad";
    if (state.flash && includes(state.flash.plaques, m)) return state.flash.tone;
    if (state.hover?.plaque === m && !state.done) return "hot";
    return match([s, o] as const)
      .with([{ kind: "tebak" }, { kind: "clue" }], ([x, c]) => (x.clues?.[c.i]?.sealed && !includes(state.opened, c.i) ? "sealed" : "plain"))
      .with([{ kind: "hitung" }, { kind: "card" }], ([, c]) => (includes(state.handed, c.i) ? "dim" : state.phase === "sisa" ? "glow" : "plain"))
      .with([{ kind: "jebak" }, { kind: "card" }], ([x, c]) =>
        includes(state.fed, c.i) && state.phase === "d" ? "good" : state.phase === "kembar" && c.i === trapOf(spec.tags.length, x.give).di ? "glow" : "plain"
      )
      .otherwise((): PlaqueLook => "plain");
  };

  const syncPlaques = (state: SessionState) => {
    const board = scene.layer.board;
    if (!board) return;
    const s = step(state);
    board.plaques.plaques.forEach((plaque, m) => {
      const o = state.options[m];
      plaque.set(o && !state.done ? optionText(labels, spec, state, s, o) : "", o ? plaqueLook(state, s, o, m) : "plain");
    });
    board.plaques.setSign(state.done && state.trust > 0 ? labels.signDone : signText(labels, spec, state, s));
  };

  const headLook = (state: SessionState, j: number, hot: number | null): HeadLook =>
    state.claim === j ? (state.unmasked ? "unmasked" : "claim") : hot === j ? "hot" : "plain";

  const syncMarkers = (state: SessionState) => {
    const board = scene.layer.board;
    const s = step(state);
    const h = state.hover;
    const at = h && !state.done ? scene.where(h) : null;
    scene.hover.visible = !!at;
    if (at) scene.hover.position.set(at.x, 0.06, at.z);
    scene.hover.scale.setScalar(h?.plaque !== undefined ? (scene.layer.plan?.plaqueW ?? 2) * 0.5 : 0.9);
    const hot = s.kind === "tebak" && h?.col !== undefined && (h.row === h.col || h.row === -1) ? h.col : null;
    board?.setLane(hot ?? (s.kind === "coba" || (s.kind === "tuding" && (state.claim ?? -1) >= 0) ? state.claim : null));
    range(spec.tags.length).forEach((j) => board?.header.set(j, t(j), headLook(state, j, hot)));
    syncPlaques(state);
  };

  const sync = (state: SessionState) => {
    const board = scene.layer.board;
    if (!board) return;
    const s = step(state);
    board.setRows(s.kind !== "jebak");
    syncRows(state, s);
    syncGhost();
    syncCounter(state, s);
    syncMarkers(state);
  };

  const tick = (dt: number, state: SessionState) => {
    const board = scene.layer.board;
    if (!board) return;
    const lift = (r: number, c: number) => (state.hover?.row === r && state.hover?.col === c && !state.done ? 0.08 : 0);
    board.rows.forEach((row, r) => row.slips.forEach((slip, c) => slip.tick(dt, lift(r, c))));
    board.counter.slips.forEach((slip, c) => slip.tick(dt, lift(-1, c)));
    board.plaques.plaques.forEach((pl, m) => pl.tick(dt, state.hover?.plaque === m && !state.done));
  };

  return { sync, syncMarkers, tick };
}

export type View = ReturnType<typeof createView>;
