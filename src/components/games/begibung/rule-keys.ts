import { constant } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import type { KeyId } from "./panel-plan-rows";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import type { Labels } from "./types";
import { createClaimVerdict } from "./claim-verdict";
import { createRuleQuestions } from "./rule-questions";

type Digit = "0" | "2" | "3" | "1" | "4" | "5" | "6" | "7" | "8" | "9";

export interface RuleKeysContext {
  idle: Flow["idle"];
  state: SessionState;
  keyMinus: Labels["keyMinus"];
  parsed: () => number | null;
  toast: Flow["toast"];
  typeFirst: Labels["typeFirst"];
  verdict: ReturnType<typeof createClaimVerdict>["verdict"];
  probe: ReturnType<typeof createRuleQuestions>["probe"];
  layer: Scene["layer"];
  synchronize: Flow["synchronize"];
}

export const createRuleKeys = ({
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
}: RuleKeysContext) => {
  const pressKey = (id: KeyId) => {
    if (!idle()) return;
    const isChecking = state.checking !== null;
    const minus = keyMinus;
    const whenBack = () => (state.buffer = state.buffer.slice(0, -1));
    const whenMinus = () =>
      (state.buffer = state.buffer.startsWith(minus) ? state.buffer.slice(minus.length) : minus + state.buffer);
    const whenAnswerKey = () => {
      const whenChecking = () => (parsed() === null ? toast(typeFirst, "info") : verdict(parsed() ?? 0));
      const probeTopRow = () => probe("top");
      return match(isChecking).when(constant(isChecking), whenChecking).otherwise(probeTopRow);
    };
    const whenFailKey = () => (isChecking ? verdict("gagal") : probe("bottom"));
    const appendDigit = (digit: Digit) =>
      (state.buffer = state.buffer.replace(minus, "").length >= 3 ? state.buffer : state.buffer + digit);
    match(id)
      .with("back", whenBack)
      .with("minus", whenMinus)
      .with("a", whenAnswerKey)
      .with("b", whenFailKey)
      .with("disp", constant(undefined))
      .otherwise(appendDigit);
    layer.panel?.key(id)?.press();
    synchronize();
  };

  return { pressKey };
};
