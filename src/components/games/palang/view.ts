import { includes, range } from "lodash-es";
import { match } from "ts-pattern";
import { createLooks } from "./looks";
import { mismatches } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { fill } from "./text";
import { optionText, signText } from "./words";
import type { Labels, Spec, Step } from "./types";

/**
 * Keeps the square in step with the session state: the tags over the
 * columns, every list's slips (seen, unseen, flashing), the claimed row, Ā
 * (or D), the glowing lane, the plaques with their sign and the hover ring.
 */
export function createView(spec: Spec, labels: Labels, scene: Scene) {
  const { rows, layer, where } = scene;
  const { tags, steps } = spec;
  const { tagAt, flashed, focus, valueLook, plaqueLook, headLook } = createLooks(spec, labels);
  const step = ({ step }: SessionState): Step => steps[step] ?? steps[0];

  const syncRows = (state: SessionState, step: Step) => {
    const f = focus(state, step);
    const odd = f === null || f < 0 ? [] : mismatches(state.truth, f);
    rows().forEach(({ setName, setBody, slips }, r) => {
      const hasClaimed = state.claim === r;
      const look = match(hasClaimed)
        .when(() => hasClaimed, () => state.isUnmasked ? "unmasked" : "claim")
        .otherwise(() => "plain" as const);
      setName(fill(match(hasClaimed)
        .returnType<string>()
        .when(() => hasClaimed, () => state.isUnmasked ? labels.unmaskName : labels.claimName)
        .otherwise(() => labels.rowName), { h: tagAt(r) }), look);
      setBody(look);
      slips.forEach(({ set }, c) => {
        const [base, text] = valueLook(state.known[r]?.[c] ?? null, c);
        const diff = match(f)
          .when(() => f === r && (step.kind === "coba" || c === f), () => includes(odd, c) ? "differ" : "same")
          .otherwise(() => null);
        set(flashed(state, r, c) ?? diff ?? base, text);
      });
    });
  };

  const syncGhost = () => {
    const ghost = layer.board?.ghost;
    ghost?.setName(labels.dotsDown, "ghost");
    ghost?.setBody("ghost");
    ghost?.slips.forEach(({ set }) => set("ghost", ""));
  };

  const syncCounter = (state: SessionState, step: Step) => {
    const counter = layer.board?.counter;
    if (!counter) return;
    const f = focus(state, step);
    const odd = f === null || f < 0 ? [] : mismatches(state.truth, f);
    counter.setName(step.kind === "jebak" ? labels.dName : labels.abarName, "abar");
    counter.setBody("abar");
    counter.slips.forEach(({ set }, c) => {
      const isV = match(step)
        .when(() => step.kind === "jebak", () => includes(state.dSet, c))
        .when(() => state.diag[c] === null, () => null)
        .otherwise(() => !state.diag[c]);
      const [base, text] = valueLook(isV, c);
      const diff = match(f)
        .when(() => f !== null && f >= 0 && (step.kind === "coba" || c === f), () => includes(odd, c) ? "differ" : "same")
        .otherwise(() => null);
      set(flashed(state, -1, c) ?? diff ?? base, step.kind === "jebak" && !isV ? labels.cellOut : text);
    });
  };

  const syncPlaques = (state: SessionState) => {
    const { board } = layer;
    if (!board) return;
    const currentStep = step(state);
    board.plaques.plaques.forEach(({ set }, m) => {
      const option = state.options[m];
      set(option && !state.isDone ? optionText(labels, spec, state, currentStep, option) : "", option ? plaqueLook(state, currentStep, option, m) : "plain");
    });
    board.plaques.setSign(state.isDone && state.trust > 0 ? labels.signDone : signText(labels, spec, state, currentStep));
  };

  const syncMarkers = (state: SessionState) => {
    const { board } = layer;
    const currentStep = step(state);
    const { hover } = state;
    const at = hover && !state.isDone ? where(hover) : null;
    scene.hover.visible = !!at;
    if (at) scene.hover.position.set(at.x, 0.06, at.z);
    scene.hover.scale.setScalar(hover?.plaque !== undefined ? (layer.plan?.plaqueW ?? 2) * 0.5 : 0.9);
    const hot = currentStep.kind === "tebak" && hover?.col !== undefined && (hover.row === hover.col || hover.row === -1) ? hover.col : null;
    board?.setLane(hot ?? (currentStep.kind === "coba" || (currentStep.kind === "tuding" && (state.claim ?? -1) >= 0) ? state.claim : null));
    range(tags.length).forEach((index) => board?.header.set(index, tagAt(index), headLook(state, index, hot)));
    syncPlaques(state);
  };

  const sync = (state: SessionState) => {
    const { board } = layer;
    if (!board) return;
    const currentStep = step(state);
    board.setRows(currentStep.kind !== "jebak");
    syncRows(state, currentStep);
    syncGhost();
    syncCounter(state, currentStep);
    syncMarkers(state);
  };

  const tick = (deltaSeconds: number, state: SessionState) => {
    const { board } = layer;
    if (!board) return;
    const lift = (row: number, col: number) => (state.hover?.row === row && state.hover?.col === col && !state.isDone ? 0.08 : 0);
    board.rows.forEach(({ slips }, r) => slips.forEach(({ tick }, c) => tick(deltaSeconds, lift(r, c))));
    board.counter.slips.forEach(({ tick }, c) => tick(deltaSeconds, lift(-1, c)));
    board.plaques.plaques.forEach(({ tick }, m) => tick(deltaSeconds, state.hover?.plaque === m && !state.isDone));
  };

  return { sync, syncMarkers, tick };
}

export type View = ReturnType<typeof createView>;
