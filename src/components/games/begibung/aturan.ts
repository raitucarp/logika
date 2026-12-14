import { includes } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { wordsOf } from "./words";
import type { KeyId } from "./panel-plan";
import type { Scene } from "./scene";
import { answerOf, probeAt, type Probe } from "./sets";
import type { SessionState } from "./state";
import { fill, num, probeText } from "./text";
import type { AturanStep, Labels } from "./types";

/**
 * The endless steps: pick a rule card, type a position on the keypad and
 * check where the rule sends it (either side), then Sajikan. Amaq Jamil and
 * Baiq Nur name positions; the player types the partner, or Gagal when the
 * rule gives no single partner there. A rule caught failing is crossed out
 * (a failed rule); a wrong answer costs patience. When every check passes,
 * the card's general reason is told, because checks alone prove nothing.
 */
export function createAturan(labels: Labels, state: SessionState, flow: Flow, scene: Scene) {
  const { toast, mistake, finish, idle, sync, good } = flow;
  const astep = () => flow.step() as AturanStep;
  const sets = (s: AturanStep): [AturanStep["rows"][0]["set"], AturanStep["rows"][1]["set"]] => [s.rows[0].set, s.rows[1].set];
  const words = (s: AturanStep) => wordsOf(labels, s) as [string, string];
  const card = () => (state.card === null ? null : astep().cards[state.card]);
  const panelAt = (id: KeyId) => scene.layer.panel?.key(id)?.group.position.clone() ?? null;
  const parsed = () => (state.buffer === "" || state.buffer === labels.keyMinus ? null : Number(state.buffer.replace(labels.keyMinus, "-")));

  const ask = (i: number) => {
    const s = astep();
    const c = s.checks[i];
    const [wa, wb] = words(s);
    const who = c.who === "amaq" ? labels.whoAmaq : labels.whoNur;
    Object.assign(state, { checking: i, buffer: "", far: { side: c.side, n: c.n, probe: null } });
    toast(fill(c.side === "top" ? labels.checkTop : labels.checkBottom, { who, wa, wb, n: num(c.n) }), "info");
    sync();
  };

  const clickCard = (i: number) => {
    if (!idle()) return;
    if (state.checking !== null) return toast(labels.cardLocked, "info");
    if (includes(state.crossed, i)) return toast(labels.cardCrossed, "info");
    Object.assign(state, { card: i, far: null });
    toast(fill(labels.cardOn, { rule: labels.rules[astep().cards[i].rule].sign }), "info");
    sync();
  };

  /** A click on a visible member: its number is typed (while checked) or checked at once (while choosing). */
  const clickItem = (row: number, id: string) => {
    if (!idle()) return;
    state.buffer = Number(id) < 0 ? labels.keyMinus + String(-Number(id)) : id;
    if (state.checking !== null) return sync();
    probe(row === 0 ? "top" : "bottom");
  };

  const probe = (side: "top" | "bottom") => {
    const s = astep();
    const c = card();
    if (!c) return toast(labels.pickFirst, "info");
    const n = parsed();
    if (n === null) return toast(labels.typeFirst, "info");
    const p = probeAt(c.rule, sets(s), side, n);
    if (!p) return toast(fill(labels.notMember, { n: num(n), w: words(s)[side === "top" ? 0 : 1] }), "info");
    Object.assign(state, { far: { side, n, probe: p }, buffer: "" });
    toast(probeText(labels, words(s), side, n, p), p.kind === "ok" ? "info" : "bad");
    sync();
  };

  /** The rule broke at a check: cross it out and choose again. */
  const drop = () => {
    Object.assign(state, { crossed: [...state.crossed, state.card ?? -1], card: null, checking: null, broken: state.broken + 1, buffer: "" });
  };

  const verdict = (said: number | "gagal") => {
    const s = astep();
    const c = card();
    const i = state.checking;
    if (!c || i === null) return;
    const check = s.checks[i];
    const p = probeAt(c.rule, sets(s), check.side, check.n) as Probe;
    const want = answerOf(p);
    const detail = probeText(labels, words(s), check.side, check.n, p);
    state.far = { side: check.side, n: check.n, probe: p };
    const at = panelAt(said === "gagal" ? "b" : "a");
    match({ want, said })
      .when(({ want: w, said: x }) => w === "gagal" && x === "gagal", () => {
        drop();
        toast(fill(labels.checkCaught, { detail }), "good");
        sync();
      })
      .when(({ want: w }) => w === "gagal", () => {
        drop();
        mistake(fill(labels.checkMissed, { detail }), null, at);
      })
      .when(({ said: x }) => x === "gagal", () => {
        state.far = { side: check.side, n: check.n, probe: null };
        mistake(fill(labels.checkFalseFail, { detail }), null, at);
      })
      .when(({ want: w, said: x }) => w === x, () => {
        if (i + 1 >= s.checks.length) return void finish(c.why ?? labels.ruleDone, null, at);
        good(at, labels.floatOk, null);
        toast(fill(labels.checkOk, { detail }), "good");
        void flow.later(1.6, () => ask(i + 1));
      })
      .otherwise(() => {
        state.far = { side: check.side, n: check.n, probe: null };
        state.buffer = "";
        mistake(fill(labels.checkWrong, { detail }), null, at);
      });
  };

  const serve = () => {
    if (!idle() || state.checking !== null) return;
    if (!card()) return toast(labels.pickFirst, "info");
    toast(labels.commitOk, "info");
    void flow.later(1.4, () => ask(0));
  };

  const pressKey = (id: KeyId) => {
    if (!idle()) return;
    const checking = state.checking !== null;
    const minus = labels.keyMinus;
    match(id)
      .with("back", () => (state.buffer = state.buffer.slice(0, -1)))
      .with("minus", () => (state.buffer = state.buffer.startsWith(minus) ? state.buffer.slice(minus.length) : minus + state.buffer))
      .with("a", () => (checking ? (parsed() === null ? toast(labels.typeFirst, "info") : verdict(parsed() ?? 0)) : probe("top")))
      .with("b", () => (checking ? verdict("gagal") : probe("bottom")))
      .with("disp", () => undefined)
      .otherwise((d) => (state.buffer = state.buffer.replace(minus, "").length >= 3 ? state.buffer : state.buffer + d));
    scene.layer.panel?.key(id)?.press();
    sync();
  };

  return { clickCard, clickItem, pressKey, serve };
}

export type Aturan = ReturnType<typeof createAturan>;
