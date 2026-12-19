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
  const { layer } = scene;
  const { keyMinus, whoAmaq, whoNur, checkTop, checkBottom, cardLocked, cardCrossed, cardOn, rules, pickFirst, typeFirst, notMember, checkCaught, checkMissed, checkFalseFail, ruleDone, floatOk, checkOk, checkWrong, commitOk } = labels;
  const { toast, mistake, finish, idle, sync, good, later } = flow;
  const astep = () => flow.step() as AturanStep;
  const sets = ({ rows }: AturanStep): [AturanStep["rows"][0]["set"], AturanStep["rows"][1]["set"]] => [rows[0].set, rows[1].set];
  const words = (aturanStep: AturanStep) => wordsOf(labels, aturanStep);
  const card = () => (state.card === null ? null : astep().cards[state.card]);
  const panelAt = (id: KeyId) => layer.panel?.key(id)?.group.position.clone() ?? null;
  const parsed = () => (state.buffer === "" || state.buffer === keyMinus ? null : Number(state.buffer.replace(keyMinus, "-")));

  const ask = (index: number) => {
    const aturanStep = astep();
    const check = aturanStep.checks[index];
    const [wa, wb] = words(aturanStep);
    const who = check.who === "amaq" ? whoAmaq : whoNur;
    Object.assign(state, { checking: index, buffer: "", far: { side: check.side, n: check.n, probe: null } });
    toast(fill(check.side === "top" ? checkTop : checkBottom, { who, wa, wb, n: num(check.n) }), "info");
    sync();
  };

  const clickCard = (index: number) => {
    if (!idle()) return;
    if (state.checking !== null) return toast(cardLocked, "info");
    if (includes(state.crossed, index)) return toast(cardCrossed, "info");
    Object.assign(state, { card: index, far: null });
    toast(fill(cardOn, { rule: rules[astep().cards[index].rule].sign }), "info");
    sync();
  };

  /** A click on a visible member: its number is typed (while checked) or checked at once (while choosing). */
  const clickItem = (row: number, id: string) => {
    if (!idle()) return;
    state.buffer = Number(id) < 0 ? keyMinus + String(-Number(id)) : id;
    if (state.checking !== null) return sync();
    probe(row === 0 ? "top" : "bottom");
  };

  const probe = (side: "top" | "bottom") => {
    const aturanStep = astep();
    const currentCard = card();
    if (!currentCard) return toast(pickFirst, "info");
    const n = parsed();
    if (n === null) return toast(typeFirst, "info");
    const probe = probeAt(currentCard.rule, sets(aturanStep), side, n);
    if (!probe) return toast(fill(notMember, { n: num(n), w: words(aturanStep)[side === "top" ? 0 : 1] }), "info");
    Object.assign(state, { far: { side, n, probe }, buffer: "" });
    toast(probeText(labels, words(aturanStep), side, n, probe), probe.kind === "ok" ? "info" : "bad");
    sync();
  };

  /** The rule broke at a check: cross it out and choose again. */
  const drop = () => {
    Object.assign(state, { crossed: [...state.crossed, state.card ?? -1], card: null, checking: null, broken: state.broken + 1, buffer: "" });
  };

  const verdict = (said: number | "gagal") => {
    const aturanStep = astep();
    const currentCard = card();
    const { checking } = state;
    if (!currentCard || checking === null) return;
    const check = aturanStep.checks[checking];
    const probe = probeAt(currentCard.rule, sets(aturanStep), check.side, check.n) as Probe;
    const want = answerOf(probe);
    const detail = probeText(labels, words(aturanStep), check.side, check.n, probe);
    state.far = { side: check.side, n: check.n, probe };
    const at = panelAt(said === "gagal" ? "b" : "a");
    match({ want, said })
      .when(({ want: w, said: x }) => w === "gagal" && x === "gagal", () => {
        drop();
        toast(fill(checkCaught, { detail }), "good");
        sync();
      })
      .when(({ want: w }) => w === "gagal", () => {
        drop();
        mistake(fill(checkMissed, { detail }), null, at);
      })
      .when(({ said: x }) => x === "gagal", () => {
        state.far = { side: check.side, n: check.n, probe: null };
        mistake(fill(checkFalseFail, { detail }), null, at);
      })
      .when(({ want: w, said: x }) => w === x, () => {
        if (checking + 1 >= aturanStep.checks.length) return void finish(currentCard.why ?? ruleDone, null, at);
        good(at, floatOk, null);
        toast(fill(checkOk, { detail }), "good");
        void later(1.6, () => ask(checking + 1));
      })
      .otherwise(() => {
        state.far = { side: check.side, n: check.n, probe: null };
        state.buffer = "";
        mistake(fill(checkWrong, { detail }), null, at);
      });
  };

  const serve = () => {
    if (!idle() || state.checking !== null) return;
    if (!card()) return toast(pickFirst, "info");
    toast(commitOk, "info");
    void later(1.4, () => ask(0));
  };

  const pressKey = (id: KeyId) => {
    if (!idle()) return;
    const isChecking = state.checking !== null;
    const minus = keyMinus;
    match(id)
      .with("back", () => (state.buffer = state.buffer.slice(0, -1)))
      .with("minus", () => (state.buffer = state.buffer.startsWith(minus) ? state.buffer.slice(minus.length) : minus + state.buffer))
      .with("a", () => match(isChecking)
        .when(() => isChecking, () => parsed() === null ? toast(typeFirst, "info") : verdict(parsed() ?? 0))
        .otherwise(() => probe("top")))
      .with("b", () => (isChecking ? verdict("gagal") : probe("bottom")))
      .with("disp", () => undefined)
      .otherwise((d) => (state.buffer = state.buffer.replace(minus, "").length >= 3 ? state.buffer : state.buffer + d));
    layer.panel?.key(id)?.press();
    sync();
  };

  return { clickCard, clickItem, pressKey, serve };
}

export type Aturan = ReturnType<typeof createAturan>;
