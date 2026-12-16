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
  const bankName = (b: BankId) => labels.bank[b];
  /** Levers whose counterpart has been told already. */
  const told = new Set<number>();
  const stopText = () => {
    const stop = spec.stops[state.stop];
    const text = BANKS.map((b) => repText(labels, spec[b].build, state.core.reps[b], state.core.plain));
    return stop?.say ?? fill(labels.stopDone, { ilir: text[0], ulu: text[1] });
  };

  /** After an accepted move: stops reached in a row (the lever's own note, if any, comes first). */
  const settle = (say: string | null) => {
    const next = advance(spec, state.stop, valueNow(spec, state.core));
    if (next > state.stop) return void flow.reach(next, say ? `${say} ${stopText()}` : stopText());
    if (say) flow.toast(say, "info");
    flow.sync();
  };

  const lever = (i: number) => {
    const m = spec.moves[i];
    const before = state.core;
    const out = press(spec, before, i);
    match(out)
      .with({ kind: "ok" }, (o) => {
        const tidied = m.op === "ringkas" && !some(BANKS, (b) => canTidy(spec[b].build, before.reps[b]));
        Object.assign(state, { core: o.core, moves: state.moves + 1, flash: { bank: "both", tone: "good" } });
        BANKS.forEach((b) => {
          flow.floatAt(b, m.sign, flow.palette.sage);
          if (!tidied) flow.rows()?.[b].hop();
        });
        const unlocked = spec.forget === "verify" && !verified(spec, before) && verified(spec, o.core);
        const fresh = !told.has(i);
        told.add(i);
        const say = tidied ? labels.tidyIdle : unlocked ? `${m.why} ${labels.verifiedNow}` : fresh ? m.why : null;
        settle(say);
      })
      .with({ kind: "full" }, (o) => {
        const cap = spec[o.bank].cap ?? 0;
        const vars = { bank: bankName(o.bank), rep: repText(labels, spec[o.bank].build, o.rep, false), load: loadOf(spec[o.bank].build, o.rep), cap };
        const hint = spec.moves.some((x) => x.op === "ringkas") ? ` ${labels.fullHint}` : "";
        flow.fault("desync", fill(labels.full, vars) + hint, o.bank);
      })
      .with({ kind: "raw" }, (o) => flow.fault("desync", fill(labels.raw, { bank: bankName(o.bank), n: pempekN(spec) }), o.bank))
      .with({ kind: "none" }, (o) => flow.fault("desync", fill(labels.none, { bank: bankName(o.bank) }), o.bank))
      .exhaustive();
  };

  const booth = () => {
    const n = pempekN(spec);
    if (state.core.plain) return flow.toast(fill(labels.translatePlain, { n }), "info");
    if (!canTranslate(spec, state.core)) return flow.toast(fill(labels.translateIdle, { n }), "info");
    Object.assign(state, { core: translate(state.core), moves: state.moves + 1, translations: state.translations + 1 });
    flow.floatAt("ilir", fill(labels.slipText, { a: n, b: 0 }), flow.palette.gold);
    flow.toast(fill(labels.translated, { n }), "good");
    flow.sync();
  };

  const glasses = () => {
    if (state.core.plain) return flow.toast(labels.forgetIdle, "info");
    if (!canForget(spec, state.core)) {
      const left = toVerify(spec).filter((i) => !state.core.used.includes(i)).map((i) => spec.moves[i].sign);
      return flow.toast(fill(labels.forgetLocked, { left: left.join(", ") }), "info");
    }
    state.core = forget(spec, state.core);
    flow.toast(labels.forgetDone, "good");
    flow.sync();
  };

  const claim = () => {
    const stop = spec.stops[state.stop];
    if (stop?.kind !== "best") return flow.toast(labels.claimNot, "info");
    state.moves += 1;
    const verdict = claimText(spec, labels, stop, valueNow(spec, state.core));
    if (verdict.right) return void flow.reach(state.stop + 1, stop.say ?? labels.claimGood);
    flow.fault("wrong", verdict.text, null);
  };

  const answer = (j: number) => {
    const ask = spec.asks?.[state.ask];
    if (!ask) return;
    if (ask.zero) {
      flow.floatAt("ilir", labels.floatNotSame, flow.palette.soga);
      flow.floatAt("ulu", labels.floatSame, flow.palette.sage);
    }
    if (j === ask.answer) return void flow.answered(ask.win);
    flow.fault("wrong", fill(labels.askWrong, { why: ask.why }), null);
  };

  const raftInfo = (bank: BankId) => {
    const build = spec[bank].build;
    const rep = state.core.reps[bank];
    const vars = { bank: bankName(bank), a: rep[0], b: rep[1], rep: repText(labels, build, rep, false), value: repText(labels, build, rep, true) };
    flow.toast(fill(state.core.plain ? labels.plainInfo : labels.raftInfo[build], vars), "info");
  };

  return { lever, booth, glasses, claim, answer, repeat: () => flow.askNow(), raftInfo };
}

export type Actions = ReturnType<typeof createActions>;
