import { filter, includes, map, range } from "lodash-es";
import { burst } from "../engine";
import { floatWord } from "./smoke-effects";
import { COUNT_IN, judgedBy, shotTarget, SLOW, volleyOver } from "./rules";
import type { SalvoRound } from "./rounds";
import { resetVolley } from "./state";
import { doneText, whyText } from "./text";
import type { FlowDependencies } from "./flow";

/** What a volley needs from the round flow. */
export interface VolleyCore {
  readonly synchronize: () => void;
  readonly spend: (why: string) => void;
  readonly next: () => void;
}

/**
 * One volley: Mulai sends Iman walking in from the left, every press fires
 * the cannon whose beat it is (with grace), and each cannon is judged once
 * its beat has passed. A volley with mistakes waits for Ulangi; a clean one
 * is recorded on Kak Ros' board and the next round opens.
 */
export function createVolley(dependencies: FlowDependencies, core: VolleyCore) {
  const { stage, tween, specification, labels, expanded, scene, state, toaster, alive } = dependencies;
  const { palette } = stage;
  const { synchronize, spend } = core;
  const width = specification.cannons;
  const start = specification.start ?? 1;
  const salvo = () => (expanded.rounds[state.round] ?? expanded.rounds[0]) as SalvoRound;
  const playing = () => state.phase === "hitung" || state.phase === "salvo";
  const textScale = () => scene.layer.plan?.textScale ?? 1;

  const begin = () => {
    if (state.phase !== "siap") return;
    resetVolley(state, width);
    Object.assign(state, { phase: "hitung", beat: -COUNT_IN });
    synchronize();
  };

  const shot = () => {
    if (!playing()) return;
    const salvoRound = salvo();
    const otherIndex = shotTarget(salvoRound.want, state.fired, state.beat);
    const cannon = otherIndex === null ? undefined : scene.layer.cannons[otherIndex];
    if (otherIndex === null || !cannon) return;
    const markAsFired = (wasFolded: boolean, index: number) => wasFolded || index === otherIndex;
    state.fired = map(state.fired, markAsFired);
    cannon.fire();
    const { at, direction } = cannon.muzzle();
    const isGood = salvoRound.want[otherIndex];
    scene.smoke.blow(at, direction, isGood ? palette.paper : palette.inkSoft, isGood ? 2.6 : 1.2);
    floatWord(
      stage,
      at.clone().setY(at.y + 0.5),
      isGood ? labels.floatFire : labels.floatWrong,
      isGood ? palette.gold : palette.soga,
      textScale()
    );
    if (isGood) burst(stage, at, palette.gold, 14);
    else {
      Object.assign(state, { misfires: state.misfires + 1, errors: state.errors + 1 });
      cannon.markBad();
      spend(whyText(labels, salvoRound, expanded.lists, otherIndex, start));
    }
    synchronize();
  };

  /** Cannon j's beat has passed: a cannon that should have fired and did not is a miss. */
  const judge = (index: number) => {
    const salvoRound = salvo();
    if (!salvoRound.want[index] || state.fired[index]) return;
    Object.assign(state, { misses: state.misses + 1, errors: state.errors + 1 });
    const cannon = scene.layer.cannons[index];
    cannon?.markBad();
    if (cannon) floatWord(stage, cannon.muzzle().at.setY(1.4), labels.floatMiss, palette.soga, textScale());
    spend(whyText(labels, salvoRound, expanded.lists, index, start));
  };

  const endVolley = async () => {
    if (state.errors > 0) {
      state.phase = "siap";
      toaster.later(labels.retry, "info");
      return synchronize();
    }
    Object.assign(state, { isSolved: true, phase: "jeda" });
    synchronize();
    toaster.say(doneText(labels, salvo(), expanded.lists), "good");
    await tween.wait(1.6);
    if (alive() && state.phase === "jeda") core.next();
  };

  const tickBeat = (deltaSeconds: number) => {
    if (!playing()) return;
    state.beat += (deltaSeconds * specification.beatsPerMinute * (state.isSlow ? SLOW : 1)) / 60;
    if (state.phase === "hitung" && state.beat >= 0) state.phase = "salvo";
    const isOverdueCannon = (index: number) => !state.judged[index] && judgedBy(index, state.beat);
    const due = filter(range(width), isOverdueCannon);
    if (due.length > 0) {
      const markAsJudged = (isJudged: boolean, index: number) => isJudged || includes(due, index);
      state.judged = map(state.judged, markAsJudged);
      due.forEach(judge);
      synchronize();
    }
    if (playing() && volleyOver(width, state.beat)) void endVolley();
  };

  return { begin, shot, tickBeat, playing };
}
