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
  const { mistake, good, finish, toast } = flow;
  const n = spec.tags.length;
  const t = (x: number) => tagOf(spec.tags, x);
  const set = (s: number[]) => setText(labels, spec.tags, s);
  const card = (i: number) => set(subsets(n)[i] ?? []);
  const at = (m: number) => scene.where({ plaque: m }) ?? scene.cellAt(-1);
  const lit = (m: number, tone: "good" | "bad") => ({ cells: [], plaques: [m], tone });
  const wrong = (m: number, why: string) => {
    state.tried = [...state.tried, m];
    mistake(why, at(m), lit(m, "bad"));
  };

  const clue = (s: TebakStep, i: number, m: number) => {
    const c = (s.clues ?? [])[i];
    if (!c) return;
    toast(clueSay(labels, spec.tags, state.truth, c), "info");
    if (!c.sealed || includes(state.opened, i)) return;
    state.opened = [...state.opened, i];
    const cells = cellsOf(c, state.truth);
    state.known = map(state.known, (row, x) => map(row, (k, y) => (cells.some(([a, b]) => a === x && b === y) ? !!state.truth[x]?.[y] : k)));
    good(at(m), labels.sealOpened, lit(m, "good"));
  };

  const answer = (s: TudingStep, a: Answer, m: number) => {
    const x = s.x;
    const h = tagOf(spec.tags, x, s.far);
    const on = x >= 0 && onOwn(state.truth, x);
    const vars = { h, far: s.far ?? "", fact: ownFact(labels, h, on), abar: abarFact(labels, h, !on) };
    const right = (text: string) => {
      state.unmasked = true;
      finish(text, x >= 0 ? scene.cellAt(-1, x) : at(m));
    };
    match(a)
      .with({ kind: "far" }, () => right(fill(labels.tudingFar, vars)))
      .with({ kind: "none" }, () => wrong(m, fill(labels.tudingNone, vars)))
      .with({ kind: "at" }, ({ y }) => {
        if (y === x) return right(fill(labels.tudingOk, vars));
        const seen = seenAt(state.known, state.diag, x, y);
        const v = { ...vars, h2: t(y), member: fill(state.known[x]?.[y] ? labels.memberIn : labels.memberOut, { h, h2: t(y) }), abar2: abarFact(labels, t(y), state.diag[y] === false) };
        if (seen === "differ") return right(fill(labels.tudingOk, vars));
        wrong(m, fill(seen === "agree" ? labels.tudingAgree : labels.tudingUnknown, v));
      })
      .exhaustive();
  };

  const mustahil = (s: CobaStep, m: number) => {
    const others = filter(mismatches(state.truth, s.x), (y) => y !== s.x);
    if (others.length > 0) return toast(fill(labels.cobaEarly, { h: t(s.x), list: map(others, t).join(", ") }), "info");
    const on = onOwn(state.truth, s.x);
    const text = fill(labels.cobaDone, { h: t(s.x), fact: ownFact(labels, t(s.x), on), abar: abarFact(labels, t(s.x), !on) });
    flow.reveal();
    finish(text, at(m), lit(m, "good"));
  };

  const hitung = (_: HitungStep, i: number, m: number) => {
    if (state.phase === "kartu") {
      const want = rowSet(state.truth, state.turn);
      const vars = { h: t(state.turn), set: set(want), card: card(i) };
      if (i !== subsetIndex(n, want)) return mistake(fill(labels.hitungWrong, vars), at(m), lit(m, "bad"));
      Object.assign(state, { handed: [...state.handed, i], turn: state.turn + 1 });
      toast(fill(labels.hitungOk, vars), "good");
      if (state.turn >= n) {
        state.phase = "sisa";
        toast(fill(labels.hitungSisa, { u: unheldCount(n, state.handed), n: 2 ** n, r: n }), "info");
      }
      return good(at(m), labels.floatOk, lit(m, "good"));
    }
    const abar = abarOf(state.truth);
    const who = map(filter(map(state.handed, (c, h) => (c === i ? h : -1)), (h) => h >= 0), t).join(", ");
    if (includes(state.handed, i)) return toast(fill(labels.hitungHeld, { card: card(i), who }), "info");
    if (i !== subsetIndex(n, abar)) return wrong(m, fill(labels.hitungNotAbar, { card: card(i), set: set(abar) }));
    finish(fill(labels.hitungDone, { set: set(abar), r: n, n: 2 ** n }), at(m), lit(m, "good"));
  };

  const jebak = (s: JebakStep, i: number, m: number) => {
    const trap = trapOf(n, s.give);
    const vars = { card: card(i), h: t(s.give[i] ?? 0), set: set(trap.d), h2: t(trap.x) };
    match(state.phase)
      .with("d", () => {
        if (includes(state.fed, i)) return toast(fill(labels.jebakFedAlready, vars), "info");
        if (!feedsD(n, s.give, i)) return mistake(fill(labels.jebakNoFeed, vars), at(m), lit(m, "bad"));
        Object.assign(state, { fed: [...state.fed, i], dSet: sortBy(uniq([...state.dSet, s.give[i] ?? 0])) });
        toast(fill(labels.jebakFeed, vars), "good");
        const all = every(subsets(n), (_, j) => !feedsD(n, s.give, j) || includes(state.fed, j));
        if (all) {
          Object.assign(state, { phase: "x", tried: [] });
          toast(fill(labels.jebakDDone, vars), "info");
        }
        good(at(m), labels.floatOk, lit(m, "good"));
      })
      .with("x", () => {
        if (i !== trap.di) return wrong(m, fill(labels.jebakNotD, vars));
        Object.assign(state, { phase: "kembar", tried: [] });
        toast(fill(labels.jebakX, vars), "good");
        good(at(m), labels.floatOk, lit(m, "good"));
      })
      .otherwise(() => {
        if (i === trap.di) return toast(fill(labels.jebakSelf, vars), "info");
        if (!includes(trap.twins, i)) return wrong(m, fill(labels.jebakNotTwin, vars));
        finish(fill(labels.jebakTwin, vars), at(m), lit(m, "good"));
      });
  };

  const pilih = (s: PilihStep, i: number, m: number) =>
    i === s.answer ? finish(s.why[i] ?? "", at(m), lit(m, "good")) : wrong(m, fill(labels.pilihWrong, { why: s.why[i] ?? "" }));

  const choose = (m: number) => {
    const o: Option | undefined = state.options[m];
    if (!flow.idle() || !o || includes(state.tried, m)) return;
    scene.layer.board?.plaques.plaques[m]?.strike();
    match([flow.step(), o] as const)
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
