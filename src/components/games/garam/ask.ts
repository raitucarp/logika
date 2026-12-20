import { burst } from "../engine";
import type { Flow } from "./flow";
import { samePan, zigNumber } from "./order";
import { inWindow, numberAt } from "./rules";
import { SALT } from "./pan-kit";
import { fill, panName } from "./text";
import type { AskRound, Pan } from "./types";

/**
 * Mas Hasan's questions about the zig-zag order: pick the right option on
 * the board, or click the pan a number will land on. A wrong answer is a
 * mistake, explained by where that answer really belongs.
 */
export function createAsk(flow: Flow) {
  const { specification, labels, scene, state, toast, changed, idle, finishRound, penalize, stage, world } = flow;
  const offset = specification.offset ?? 0;
  const name = (pan: Pan) => panName(specification, labels, pan);
  const askRound = (): AskRound | null => {
    const round = flow.round();
    return round.kind === "ask" ? round : null;
  };

  const answer = (index: number) => {
    const currentAskRound = askRound();
    if (!idle() || !currentAskRound || !currentAskRound.options || index < 0 || index >= currentAskRound.options.length)
      return;
    if (index === currentAskRound.answer) return finishRound(currentAskRound.done);
    penalize(currentAskRound.whys?.[index] || `${labels.optionWrong} ${currentAskRound.hint}`);
  };

  const pick = (pan: Pan) => {
    const currentAskRound = askRound();
    if (!idle() || !currentAskRound || !currentAskRound.pick) return;
    if (samePan(pan, currentAskRound.pick)) {
      burst(stage, world(scene.panPoint(pan).setY(0.4)), SALT, 18);
      scene.field.byKey[`${pan[0]},${pan[1]}`]?.setFlag(true);
      return finishRound(currentAskRound.done);
    }
    const tallyNumber = numberAt(state.path, offset, pan);
    if (tallyNumber !== null) return toast(fill(labels.pickRaked, { pan: name(pan), k: tallyNumber }), "info");
    if (!inWindow(specification.rows, specification.columns, pan)) return toast(labels.pickGhost, "info");
    penalize(
      fill(labels.pickWrong, {
        pan: name(pan),
        k: offset + zigNumber(pan),
        want: offset + zigNumber(currentAskRound.pick),
      })
    );
  };

  const hint = () => {
    const currentAskRound = askRound();
    if (!idle() || !currentAskRound) return;
    state.hints += 1;
    toast(fill(labels.hintAsk, { text: currentAskRound.hint }), "info");
    changed();
  };

  return { answer, pick, hint };
}

export type Ask = ReturnType<typeof createAsk>;
