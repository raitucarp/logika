import type { Flow } from "./flow";
import { advance, canForget, canTranslate, forget, toVerify, translate } from "./rules";
import { BANKS, valueNow } from "./core";
import type { SessionState } from "./state";
import { claimText } from "./claims";
import { fill, countPempek, representativeText } from "./text";
import type { BankId, Labels, Specification } from "./types";
import { createLeverWork } from "./lever-work";

/**
 * What the plaques and rafts do: a lever drives both rafts (or is refused as
 * a whole), the translation booth, the forgetting glasses, the claim of the
 * real level, the answers at the kedai, and a raft explaining its record.
 */
export function createActions(specification: Specification, labels: Labels, state: SessionState, flow: Flow) {
  const { reach, toast, synchronize, floatAt, palette, fault, answered, askNow } = flow;
  const {
    stopDone,
    tidyIdle,
    verifiedNow,
    fullHint,
    full,
    raw,
    none,
    translatePlain,
    translateIdle,
    slipText,
    translated,
    forgetIdle,
    forgetLocked,
    forgetDone,
    claimNot,
    claimGood,
    floatNotSame,
    floatSame,
    askWrong,
    plainInformation,
  } = labels;
  const { stops, asks } = specification;
  const bankName = (bankId: BankId) => labels.bank[bankId];
  /** Levers whose counterpart has been told already. */
  const told = new Set<number>();
  const stopText = () => {
    const stop = stops[state.stop];
    const writeRepresentativeText = (bankId: BankId) =>
      representativeText(labels, specification[bankId].build, state.core.representatives[bankId], state.core.isPlain);
    const text = BANKS.map(writeRepresentativeText);
    return stop?.say ?? fill(stopDone, { ilir: text[0], ulu: text[1] });
  };

  /** After an accepted move: stops reached in a row (the lever's own note, if any, comes first). */
  const settle = (say: string | null) => {
    const next = advance(specification, state.stop, valueNow(specification, state.core));
    if (next > state.stop) return void reach(next, say ? `${say} ${stopText()}` : stopText());
    if (say) toast(say, "info");
    synchronize();
  };
  const { lever } = createLeverWork({
    specification,
    state,
    floatAt,
    palette,
    flow,
    told,
    tidyIdle,
    verifiedNow,
    settle,
    bankName,
    labels,
    fullHint,
    fault,
    full,
    raw,
    none,
  });

  const booth = () => {
    const pempekCount = countPempek(specification);
    if (state.core.isPlain) return toast(fill(translatePlain, { n: pempekCount }), "info");
    if (!canTranslate(specification, state.core)) return toast(fill(translateIdle, { n: pempekCount }), "info");
    Object.assign(state, { core: translate(state.core), moves: state.moves + 1, translations: state.translations + 1 });
    floatAt("ilir", fill(slipText, { a: pempekCount, b: 0 }), palette.gold);
    toast(fill(translated, { n: pempekCount }), "good");
    synchronize();
  };

  const glasses = () => {
    if (state.core.isPlain) return toast(forgetIdle, "info");
    if (!canForget(specification, state.core)) {
      const isNotYetVerified = (index: number) => !state.core.used.includes(index);
      const readIndexSign = (index: number) => specification.moves[index].sign;
      const left = toVerify(specification).filter(isNotYetVerified).map(readIndexSign);
      return toast(fill(forgetLocked, { left: left.join(", ") }), "info");
    }
    state.core = forget(specification, state.core);
    toast(forgetDone, "good");
    synchronize();
  };

  const claim = () => {
    const stop = stops[state.stop];
    if (stop?.kind !== "best") return toast(claimNot, "info");
    state.moves += 1;
    const verdict = claimText(specification, labels, stop, valueNow(specification, state.core));
    if (verdict.isRight) return void reach(state.stop + 1, stop.say ?? claimGood);
    fault("wrong", verdict.text, null);
  };

  const answer = (index: number) => {
    const ask = asks?.[state.ask];
    if (!ask) return;
    if (ask.zero) {
      floatAt("ilir", floatNotSame, palette.soga);
      floatAt("ulu", floatSame, palette.sage);
    }
    if (index === ask.answer) return void answered(ask.win);
    fault("wrong", fill(askWrong, { why: ask.why }), null);
  };

  const raftInformation = (bank: BankId) => {
    const build = specification[bank].build;
    const representative = state.core.representatives[bank];
    const variables = {
      bank: bankName(bank),
      a: representative[0],
      b: representative[1],
      rep: representativeText(labels, build, representative, false),
      value: representativeText(labels, build, representative, true),
    };
    toast(fill(state.core.isPlain ? plainInformation : labels.raftInformation[build], variables), "info");
  };

  return { lever, booth, glasses, claim, answer, repeat: () => askNow(), raftInformation };
}

export type Actions = ReturnType<typeof createActions>;
