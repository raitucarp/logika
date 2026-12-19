import { filter, includes, map, range } from "lodash-es";
import { burst } from "../engine";
import { floatWord } from "./fx";
import { COUNT_IN, judgedBy, shotTarget, SLOW, volleyOver } from "./rules";
import type { SalvoRound } from "./rounds";
import { resetVolley } from "./state";
import { doneText, whyText } from "./text";
import type { FlowDeps } from "./flow";

/** What a volley needs from the round flow. */
export interface VolleyCore {
  readonly sync: () => void;
  readonly spend: (why: string) => void;
  readonly next: () => void;
}

/**
 * One volley: Mulai sends Iman walking in from the left, every press fires
 * the cannon whose beat it is (with grace), and each cannon is judged once
 * its beat has passed. A volley with mistakes waits for Ulangi; a clean one
 * is recorded on Kak Ros' board and the next round opens.
 */
export function createVolley(deps: FlowDeps, core: VolleyCore) {
  const { stage, tween, spec, labels, ex, scene, state, toaster, alive } = deps;
  const { palette } = stage;
  const { sync, spend } = core;
  const width = spec.cannons;
  const start = spec.start ?? 1;
  const salvo = () => (ex.rounds[state.round] ?? ex.rounds[0]) as SalvoRound;
  const playing = () => state.phase === "hitung" || state.phase === "salvo";
  const textScale = () => scene.layer.plan?.k ?? 1;

  const begin = () => {
    if (state.phase !== "siap") return;
    resetVolley(state, width);
    Object.assign(state, { phase: "hitung", beat: -COUNT_IN });
    sync();
  };

  const shot = () => {
    if (!playing()) return;
    const salvoRound = salvo();
    const j = shotTarget(salvoRound.want, state.fired, state.beat);
    const cannon = j === null ? undefined : scene.layer.cannons[j];
    if (j === null || !cannon) return;
    state.fired = map(state.fired, (wasFolded, index) => wasFolded || index === j);
    cannon.fire();
    const { at, dir } = cannon.muzzle();
    const isGood = salvoRound.want[j];
    scene.smoke.blow(at, dir, isGood ? palette.paper : palette.inkSoft, isGood ? 2.6 : 1.2);
    floatWord(stage, at.clone().setY(at.y + 0.5), isGood ? labels.floatFire : labels.floatWrong, isGood ? palette.gold : palette.soga, textScale());
    if (isGood) burst(stage, at, palette.gold, 14);
    else {
      Object.assign(state, { misfires: state.misfires + 1, errors: state.errors + 1 });
      cannon.markBad();
      spend(whyText(labels, salvoRound, ex.lists, j, start));
    }
    sync();
  };

  /** Cannon j's beat has passed: a cannon that should have fired and did not is a miss. */
  const judge = (j: number) => {
    const salvoRound = salvo();
    if (!salvoRound.want[j] || state.fired[j]) return;
    Object.assign(state, { misses: state.misses + 1, errors: state.errors + 1 });
    const cannon = scene.layer.cannons[j];
    cannon?.markBad();
    if (cannon) floatWord(stage, cannon.muzzle().at.setY(1.4), labels.floatMiss, palette.soga, textScale());
    spend(whyText(labels, salvoRound, ex.lists, j, start));
  };

  const endVolley = async () => {
    if (state.errors > 0) {
      state.phase = "siap";
      toaster.later(labels.retry, "info");
      return sync();
    }
    Object.assign(state, { isSolved: true, phase: "jeda" });
    sync();
    toaster.say(doneText(labels, salvo(), ex.lists), "good");
    await tween.wait(1.6);
    if (alive() && state.phase === "jeda") core.next();
  };

  const tickBeat = (deltaSeconds: number) => {
    if (!playing()) return;
    state.beat += (deltaSeconds * spec.bpm * (state.isSlow ? SLOW : 1)) / 60;
    if (state.phase === "hitung" && state.beat >= 0) state.phase = "salvo";
    const due = filter(range(width), (index) => !state.judged[index] && judgedBy(index, state.beat));
    if (due.length > 0) {
      state.judged = map(state.judged, (isV, index) => isV || includes(due, index));
      due.forEach(judge);
      sync();
    }
    if (playing() && volleyOver(width, state.beat)) void endVolley();
  };

  return { begin, shot, tickBeat, playing };
}
