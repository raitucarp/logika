import { burst } from "../engine";
import type { Flow } from "./flow";
import { samePan, zigNumber } from "./order";
import { inWindow, numberAt } from "./rules";
import { SALT } from "./pans";
import { fill, panName } from "./text";
import type { AskRound, Pan } from "./types";

/**
 * Mas Hasan's questions about the zig-zag order: pick the right option on
 * the board, or click the pan a number will land on. A wrong answer is a
 * mistake, explained by where that answer really belongs.
 */
export function createAsk(f: Flow) {
  const { spec, labels, scene, state, toast, changed } = f;
  const offset = spec.offset ?? 0;
  const name = (p: Pan) => panName(spec, labels, p);
  const askRound = (): AskRound | null => {
    const r = f.round();
    return r.kind === "ask" ? r : null;
  };

  const answer = (i: number) => {
    const r = askRound();
    if (!f.idle() || !r || !r.options || i < 0 || i >= r.options.length) return;
    if (i === r.answer) return f.finishRound(r.done);
    f.penalize(r.whys?.[i] || `${labels.optionWrong} ${r.hint}`);
  };

  const pick = (t: Pan) => {
    const r = askRound();
    if (!f.idle() || !r || !r.pick) return;
    if (samePan(t, r.pick)) {
      burst(f.stage, f.world(scene.panPoint(t).setY(0.4)), SALT, 18);
      scene.field.byKey[`${t[0]},${t[1]}`]?.setFlag(true);
      return f.finishRound(r.done);
    }
    const k = numberAt(state.path, offset, t);
    if (k !== null) return toast(fill(labels.pickRaked, { pan: name(t), k }), "info");
    if (!inWindow(spec.rows, spec.cols, t)) return toast(labels.pickGhost, "info");
    f.penalize(fill(labels.pickWrong, { pan: name(t), k: offset + zigNumber(t), want: offset + zigNumber(r.pick) }));
  };

  const hint = () => {
    const r = askRound();
    if (!f.idle() || !r) return;
    state.hints += 1;
    toast(fill(labels.hintAsk, { text: r.hint }), "info");
    changed();
  };

  return { answer, pick, hint };
}

export type Ask = ReturnType<typeof createAsk>;
