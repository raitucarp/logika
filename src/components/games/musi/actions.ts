import { some } from "lodash-es";
import { match } from "ts-pattern";
import { canTidy, loadOf } from "./builds";
import type { Flow } from "./flow";
import { BANKS, advance, canForget, canTranslate, forget, press, toVerify, translate, valueNow, verified } from "./rules";
import type { SessionState } from "./state";
import { claimText } from "./claims";
import { fill, pempekN, repText } from "./text";
import type { BankId, Labels, Spec } from "./types";

/**
 * What the plaques and rafts do: a lever drives both rafts (or is refused as
 * a whole), the translation booth, the forgetting glasses, the claim of the
 * real level, the answers at the kedai, and a raft explaining its record.
 */
export function createActions(spec: Spec, labels: Labels, state: SessionState, flow: Flow) {
  const { reach, toast, sync, floatAt, palette, fault, answered, askNow } = flow;
  const { stopDone, tidyIdle, verifiedNow, fullHint, full, raw, none, translatePlain, translateIdle, slipText, translated, forgetIdle, forgetLocked, forgetDone, claimNot, claimGood, floatNotSame, floatSame, askWrong, plainInfo } = labels;
  const { stops, asks } = spec;
  const bankName = (bankId: BankId) => labels.bank[bankId];
  /** Levers whose counterpart has been told already. */
  const told = new Set<number>();
  const stopText = () => {
    const stop = stops[state.stop];
    const text = BANKS.map((bankId) => repText(labels, spec[bankId].build, state.core.reps[bankId], state.core.isPlain));
    return stop?.say ?? fill(stopDone, { ilir: text[0], ulu: text[1] });
  };

  /** After an accepted move: stops reached in a row (the lever's own note, if any, comes first). */
  const settle = (say: string | null) => {
    const next = advance(spec, state.stop, valueNow(spec, state.core));
    if (next > state.stop) return void reach(next, say ? `${say} ${stopText()}` : stopText());
    if (say) toast(say, "info");
    sync();
  };

  const lever = (index: number) => {
    const move = spec.moves[index];
    const before = state.core;
    const out = press(spec, before, index);
    match(out)
      .with({ kind: "ok" }, (o) => {
        const isTidied = move.op === "ringkas" && !some(BANKS, (bankId) => canTidy(spec[bankId].build, before.reps[bankId]));
        Object.assign(state, { core: o.core, moves: state.moves + 1, flash: { bank: "both", tone: "good" } });
        BANKS.forEach((bankId) => {
          floatAt(bankId, move.sign, palette.sage);
          if (!isTidied) flow.rows()?.[bankId].hop();
        });
        const isUnlocked = spec.forget === "verify" && !verified(spec, before) && verified(spec, o.core);
        const isFresh = !told.has(index);
        told.add(index);
        const say = match(isTidied)
          .when(() => isTidied, () => tidyIdle)
          .when(() => isUnlocked, () => `${move.why} ${verifiedNow}`)
          .when(() => isFresh, () => move.why)
          .otherwise(() => null);
        settle(say);
      })
      .with({ kind: "full" }, ({ bank, rep }) => {
        const cap = spec[bank].cap ?? 0;
        const vars = { bank: bankName(bank), rep: repText(labels, spec[bank].build, rep, false), load: loadOf(spec[bank].build, rep), cap };
        const hint = spec.moves.some((moveSpec) => moveSpec.op === "ringkas") ? ` ${fullHint}` : "";
        fault("desync", fill(full, vars) + hint, bank);
      })
      .with({ kind: "raw" }, ({ bank }) => fault("desync", fill(raw, { bank: bankName(bank), n: pempekN(spec) }), bank))
      .with({ kind: "none" }, ({ bank }) => fault("desync", fill(none, { bank: bankName(bank) }), bank))
      .exhaustive();
  };

  const booth = () => {
    const n = pempekN(spec);
    if (state.core.isPlain) return toast(fill(translatePlain, { n }), "info");
    if (!canTranslate(spec, state.core)) return toast(fill(translateIdle, { n }), "info");
    Object.assign(state, { core: translate(state.core), moves: state.moves + 1, translations: state.translations + 1 });
    floatAt("ilir", fill(slipText, { a: n, b: 0 }), palette.gold);
    toast(fill(translated, { n }), "good");
    sync();
  };

  const glasses = () => {
    if (state.core.isPlain) return toast(forgetIdle, "info");
    if (!canForget(spec, state.core)) {
      const left = toVerify(spec).filter((index) => !state.core.used.includes(index)).map((index) => spec.moves[index].sign);
      return toast(fill(forgetLocked, { left: left.join(", ") }), "info");
    }
    state.core = forget(spec, state.core);
    toast(forgetDone, "good");
    sync();
  };

  const claim = () => {
    const stop = stops[state.stop];
    if (stop?.kind !== "best") return toast(claimNot, "info");
    state.moves += 1;
    const verdict = claimText(spec, labels, stop, valueNow(spec, state.core));
    if (verdict.isRight) return void reach(state.stop + 1, stop.say ?? claimGood);
    fault("wrong", verdict.text, null);
  };

  const answer = (j: number) => {
    const ask = asks?.[state.ask];
    if (!ask) return;
    if (ask.zero) {
      floatAt("ilir", floatNotSame, palette.soga);
      floatAt("ulu", floatSame, palette.sage);
    }
    if (j === ask.answer) return void answered(ask.win);
    fault("wrong", fill(askWrong, { why: ask.why }), null);
  };

  const raftInfo = (bank: BankId) => {
    const build = spec[bank].build;
    const rep = state.core.reps[bank];
    const vars = { bank: bankName(bank), a: rep[0], b: rep[1], rep: repText(labels, build, rep, false), value: repText(labels, build, rep, true) };
    toast(fill(state.core.isPlain ? plainInfo : labels.raftInfo[build], vars), "info");
  };

  return { lever, booth, glasses, claim, answer, repeat: () => askNow(), raftInfo };
}

export type Actions = ReturnType<typeof createActions>;
