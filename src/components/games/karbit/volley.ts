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
  sync: () => void;
  spend: (why: string) => void;
  next: () => void;
}

/**
 * One volley: Mulai sends Iman walking in from the left, every press fires
 * the cannon whose beat it is (with grace), and each cannon is judged once
 * its beat has passed. A volley with mistakes waits for Ulangi; a clean one
 * is recorded on Kak Ros' board and the next round opens.
 */
export function createVolley(d: FlowDeps, core: VolleyCore) {
  const { stage, tween, spec, labels, ex, scene, state, toaster } = d;
  const { palette } = stage;
  const { sync, spend } = core;
  const w = spec.cannons;
  const start = spec.start ?? 1;
  const salvo = () => (ex.rounds[state.round] ?? ex.rounds[0]) as SalvoRound;
  const playing = () => state.phase === "hitung" || state.phase === "salvo";
  const textScale = () => scene.layer.plan?.k ?? 1;

  const begin = () => {
    if (state.phase !== "siap") return;
    resetVolley(state, w);
    Object.assign(state, { phase: "hitung", beat: -COUNT_IN });
    sync();
  };

  const shot = () => {
    if (!playing()) return;
    const r = salvo();
    const j = shotTarget(r.want, state.fired, state.beat);
    const cannon = j === null ? undefined : scene.layer.cannons[j];
    if (j === null || !cannon) return;
    state.fired = map(state.fired, (f, k) => f || k === j);
    cannon.fire();
    const { at, dir } = cannon.muzzle();
    const good = r.want[j];
    scene.smoke.blow(at, dir, good ? palette.paper : palette.inkSoft, good ? 2.6 : 1.2);
    floatWord(stage, at.clone().setY(at.y + 0.5), good ? labels.floatFire : labels.floatWrong, good ? palette.gold : palette.soga, textScale());
    if (good) burst(stage, at, palette.gold, 14);
    else {
      Object.assign(state, { misfires: state.misfires + 1, errors: state.errors + 1 });
      cannon.markBad();
      spend(whyText(labels, r, ex.lists, j, start));
    }
    sync();
  };

  /** Cannon j's beat has passed: a cannon that should have fired and did not is a miss. */
  const judge = (j: number) => {
    const r = salvo();
    if (!r.want[j] || state.fired[j]) return;
    Object.assign(state, { misses: state.misses + 1, errors: state.errors + 1 });
    const cannon = scene.layer.cannons[j];
    cannon?.markBad();
    if (cannon) floatWord(stage, cannon.muzzle().at.setY(1.4), labels.floatMiss, palette.soga, textScale());
    spend(whyText(labels, r, ex.lists, j, start));
  };

  const endVolley = async () => {
    if (state.errors > 0) {
      state.phase = "siap";
      toaster.later(labels.retry, "info");
      return sync();
    }
    Object.assign(state, { solved: true, phase: "jeda" });
    sync();
    toaster.say(doneText(labels, salvo(), ex.lists), "good");
    await tween.wait(1.6);
    if (d.alive() && state.phase === "jeda") core.next();
  };

  const tickBeat = (dt: number) => {
    if (!playing()) return;
    state.beat += (dt * spec.bpm * (state.slow ? SLOW : 1)) / 60;
    if (state.phase === "hitung" && state.beat >= 0) state.phase = "salvo";
    const due = filter(range(w), (j) => !state.judged[j] && judgedBy(j, state.beat));
    if (due.length > 0) {
      state.judged = map(state.judged, (v, k) => v || includes(due, k));
      due.forEach(judge);
      sync();
    }
    if (playing() && volleyOver(w, state.beat)) void endVolley();
  };

  return { begin, shot, tickBeat, playing };
}
