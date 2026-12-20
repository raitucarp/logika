import { includes } from "lodash-es";
import type { Flow } from "./flow";
import { wordsOf } from "./words";
import type { KeyId } from "./panel-plan-rows";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { fill } from "./text";
import type { AturanStep, Labels } from "./types";
import { createClaimVerdict } from "./claim-verdict";
import { createRuleQuestions } from "./rule-questions";
import { createRuleKeys } from "./rule-keys";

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
  const {
    keyMinus,
    whoAmaq,
    whoNur,
    checkTop,
    checkBottom,
    cardLocked,
    cardCrossed,
    cardOn,
    rules,
    pickFirst,
    typeFirst,
    notMember,
    checkCaught,
    checkMissed,
    checkFalseFail,
    ruleDone,
    floatOk,
    checkOk,
    checkWrong,
    commitOk,
  } = labels;
  const { toast, mistake, finish, idle, synchronize, good, later } = flow;
  const astep = () => flow.step() as AturanStep;
  const sets = ({ rows }: AturanStep): [AturanStep["rows"][0]["set"], AturanStep["rows"][1]["set"]] => [
    rows[0].set,
    rows[1].set,
  ];
  const words = (aturanStep: AturanStep) => wordsOf(labels, aturanStep);
  const card = () => (state.card === null ? null : astep().cards[state.card]);
  const panelAt = (id: KeyId) => layer.panel?.key(id)?.group.position.clone() ?? null;
  const parsed = () =>
    state.buffer === "" || state.buffer === keyMinus ? null : Number(state.buffer.replace(keyMinus, "-"));
  const { ask, probe } = createRuleQuestions({
    astep,
    words,
    whoAmaq,
    whoNur,
    state,
    toast,
    checkTop,
    checkBottom,
    synchronize,
    card,
    pickFirst,
    parsed,
    typeFirst,
    sets,
    notMember,
    labels,
  });

  const clickCard = (index: number) => {
    if (!idle()) return;
    if (state.checking !== null) return toast(cardLocked, "info");
    if (includes(state.crossed, index)) return toast(cardCrossed, "info");
    Object.assign(state, { card: index, far: null });
    toast(fill(cardOn, { rule: rules[astep().cards[index].rule].sign }), "info");
    synchronize();
  };

  /** A click on a visible member: its number is typed (while checked) or checked at once (while choosing). */
  const clickItem = (row: number, id: string) => {
    if (!idle()) return;
    state.buffer = Number(id) < 0 ? keyMinus + String(-Number(id)) : id;
    if (state.checking !== null) return synchronize();
    probe(row === 0 ? "top" : "bottom");
  };
  const { verdict } = createClaimVerdict({
    state,
    astep,
    card,
    sets,
    labels,
    words,
    panelAt,
    toast,
    checkCaught,
    synchronize,
    mistake,
    checkMissed,
    checkFalseFail,
    finish,
    ruleDone,
    good,
    floatOk,
    checkOk,
    ask,
    later,
    checkWrong,
  });

  const serve = () => {
    if (!idle() || state.checking !== null) return;
    if (!card()) return toast(pickFirst, "info");
    toast(commitOk, "info");
    const askFirstCheck = () => ask(0);
    void later(1.4, askFirstCheck);
  };
  const { pressKey } = createRuleKeys({
    idle,
    state,
    keyMinus,
    parsed,
    toast,
    typeFirst,
    verdict,
    probe,
    layer,
    synchronize,
  });

  return { clickCard, clickItem, pressKey, serve };
}

export type Aturan = ReturnType<typeof createAturan>;
