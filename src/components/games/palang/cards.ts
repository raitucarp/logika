import { every, filter, includes, map, sortBy, uniq } from "lodash-es";
import { match } from "ts-pattern";
import { cellsOf } from "./clues";
import type { Flow } from "./flow";
import { abarOf, feedsD, mismatches, onOwn, rowSet, seenAt, subsetIndex, subsets, trapOf, type Answer } from "./rules";
import type { Scene } from "./scene";
import type { Option, SessionState } from "./state";
import { abarFact, clueSay, fill, ownFact, setText, tagOf } from "./text";
import type { CobaStep, HitungStep, JebakStep, Labels, PilihStep, Spec, TebakStep, TudingStep } from "./types";
import { unheldCount } from "./words";

/**
 * What a plaque does: opens or rereads a clue, answers Mpok Romlah's claim,
 * declares "impossible" while trying, hands out or picks list cards while
 * counting and trapping, or answers a riddle.
 */
export function createCards(spec: Spec, labels: Labels, state: SessionState, flow: Flow, scene: Scene) {
  const { where, cellAt, layer } = scene;
  const { tags } = spec;
  const { mistake, good, finish, toast, reveal, idle } = flow;
  const n = tags.length;
  const t = (x: number) => tagOf(tags, x);
  const set = (s: number[]) => setText(labels, tags, s);
  const card = (index: number) => set(subsets(n)[index] ?? []);
  const at = (m: number) => where({ plaque: m }) ?? cellAt(-1);
  const lit = (m: number, tone: "good" | "bad") => ({ cells: [], plaques: [m], tone });
  const wrong = (m: number, why: string) => {
    state.tried = [...state.tried, m];
    mistake(why, at(m), lit(m, "bad"));
  };

  const clue = ({ clues }: TebakStep, index: number, m: number) => {
    const clue = (clues ?? [])[index];
    if (!clue) return;
    toast(clueSay(labels, tags, state.truth, clue), "info");
    if (!clue.sealed || includes(state.opened, index)) return;
    state.opened = [...state.opened, index];
    const cells = cellsOf(clue, state.truth);
    state.known = map(state.known, (row, x) => map(row, (isKnown, y) => (cells.some(([a, b]) => a === x && b === y) ? !!state.truth[x]?.[y] : isKnown)));
    good(at(m), labels.sealOpened, lit(m, "good"));
  };

  const answer = (tudingStep: TudingStep, answer: Answer, m: number) => {
    const { far, x } = tudingStep;
    const tag = tagOf(tags, x, far);
    const isOn = x >= 0 && onOwn(state.truth, x);
    const vars = { h: tag, far: far ?? "", fact: ownFact(labels, tag, isOn), abar: abarFact(labels, tag, !isOn) };
    const right = (text: string) => {
      state.isUnmasked = true;
      finish(text, x >= 0 ? cellAt(-1, x) : at(m));
    };
    match(answer)
      .with({ kind: "far" }, () => right(fill(labels.tudingFar, vars)))
      .with({ kind: "none" }, () => wrong(m, fill(labels.tudingNone, vars)))
      .with({ kind: "at" }, ({ y }) => {
        if (y === x) return right(fill(labels.tudingOk, vars));
        const seen = seenAt(state.known, state.diag, x, y);
        const v = { ...vars, h2: t(y), member: fill(state.known[x]?.[y] ? labels.memberIn : labels.memberOut, { h: tag, h2: t(y) }), abar2: abarFact(labels, t(y), state.diag[y] === false) };
        if (seen === "differ") return right(fill(labels.tudingOk, vars));
        wrong(m, fill(seen === "agree" ? labels.tudingAgree : labels.tudingUnknown, v));
      })
      .exhaustive();
  };

  const mustahil = (cobaStep: CobaStep, m: number) => {
    const others = filter(mismatches(state.truth, cobaStep.x), (y) => y !== cobaStep.x);
    if (others.length > 0) return toast(fill(labels.cobaEarly, { h: t(cobaStep.x), list: map(others, t).join(", ") }), "info");
    const isOn = onOwn(state.truth, cobaStep.x);
    const text = fill(labels.cobaDone, { h: t(cobaStep.x), fact: ownFact(labels, t(cobaStep.x), isOn), abar: abarFact(labels, t(cobaStep.x), !isOn) });
    reveal();
    finish(text, at(m), lit(m, "good"));
  };

  const hitung = (_: HitungStep, index: number, m: number) => {
    if (state.phase === "kartu") {
      const want = rowSet(state.truth, state.turn);
      const vars = { h: t(state.turn), set: set(want), card: card(index) };
      if (index !== subsetIndex(n, want)) return mistake(fill(labels.hitungWrong, vars), at(m), lit(m, "bad"));
      Object.assign(state, { handed: [...state.handed, index], turn: state.turn + 1 });
      toast(fill(labels.hitungOk, vars), "good");
      if (state.turn >= n) {
        state.phase = "sisa";
        toast(fill(labels.hitungSisa, { u: unheldCount(n, state.handed), n: 2 ** n, r: n }), "info");
      }
      return good(at(m), labels.floatOk, lit(m, "good"));
    }
    const abar = abarOf(state.truth);
    const who = map(filter(map(state.handed, (c, h) => (c === index ? h : -1)), (height) => height >= 0), t).join(", ");
    if (includes(state.handed, index)) return toast(fill(labels.hitungHeld, { card: card(index), who }), "info");
    if (index !== subsetIndex(n, abar)) return wrong(m, fill(labels.hitungNotAbar, { card: card(index), set: set(abar) }));
    finish(fill(labels.hitungDone, { set: set(abar), r: n, n: 2 ** n }), at(m), lit(m, "good"));
  };

  const jebak = ({ give }: JebakStep, index: number, m: number) => {
    const trap = trapOf(n, give);
    const vars = { card: card(index), h: t(give[index] ?? 0), set: set(trap.d), h2: t(trap.x) };
    match(state.phase)
      .with("d", () => {
        if (includes(state.fed, index)) return toast(fill(labels.jebakFedAlready, vars), "info");
        if (!feedsD(n, give, index)) return mistake(fill(labels.jebakNoFeed, vars), at(m), lit(m, "bad"));
        Object.assign(state, { fed: [...state.fed, index], dSet: sortBy(uniq([...state.dSet, give[index] ?? 0])) });
        toast(fill(labels.jebakFeed, vars), "good");
        const isEverything = every(subsets(n), (_, subsetIndex) => !feedsD(n, give, subsetIndex) || includes(state.fed, subsetIndex));
        if (isEverything) {
          Object.assign(state, { phase: "x", tried: [] });
          toast(fill(labels.jebakDDone, vars), "info");
        }
        good(at(m), labels.floatOk, lit(m, "good"));
      })
      .with("x", () => {
        if (index !== trap.di) return wrong(m, fill(labels.jebakNotD, vars));
        Object.assign(state, { phase: "kembar", tried: [] });
        toast(fill(labels.jebakX, vars), "good");
        good(at(m), labels.floatOk, lit(m, "good"));
      })
      .otherwise(() => {
        if (index === trap.di) return toast(fill(labels.jebakSelf, vars), "info");
        if (!includes(trap.twins, index)) return wrong(m, fill(labels.jebakNotTwin, vars));
        finish(fill(labels.jebakTwin, vars), at(m), lit(m, "good"));
      });
  };

  const pilih = ({ answer, why }: PilihStep, index: number, m: number) =>
    index === answer ? finish(why[index] ?? "", at(m), lit(m, "good")) : wrong(m, fill(labels.pilihWrong, { why: why[index] ?? "" }));

  const choose = (m: number) => {
    const option: Option | undefined = state.options[m];
    if (!idle() || !option || includes(state.tried, m)) return;
    layer.board?.plaques.plaques[m]?.strike();
    match([flow.step(), option] as const)
      .with([{ kind: "tebak" }, { kind: "clue" }], ([s, x]) => clue(s, x.i, m))
      .with([{ kind: "tuding" }, { kind: "answer" }], ([s, x]) => answer(s, x.a, m))
      .with([{ kind: "coba" }, { kind: "mustahil" }], ([s]) => mustahil(s, m))
      .with([{ kind: "hitung" }, { kind: "card" }], ([s, x]) => hitung(s, x.i, m))
      .with([{ kind: "jebak" }, { kind: "card" }], ([s, x]) => jebak(s, x.i, m))
      .with([{ kind: "pilih" }, { kind: "pilih" }], ([s, x]) => pilih(s, x.i, m))
      .otherwise(() => undefined);
  };

  return { choose };
}

export type Cards = ReturnType<typeof createCards>;
