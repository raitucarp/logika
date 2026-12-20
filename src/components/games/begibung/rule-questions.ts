import type { Flow } from "./flow";
import { probeAt } from "./sets";
import type { SessionState } from "./state";
import { fill, number, probeText } from "./text";
import type { AturanStep, Labels } from "./types";
import type { Card } from "./types";

type Side = "top" | "bottom";

export interface RuleQuestionsContext {
  astep: () => AturanStep;
  words: (aturanStep: AturanStep) => [string, string, ...string[]];
  whoAmaq: Labels["whoAmaq"];
  whoNur: Labels["whoNur"];
  state: SessionState;
  toast: Flow["toast"];
  checkTop: Labels["checkTop"];
  checkBottom: Labels["checkBottom"];
  synchronize: Flow["synchronize"];
  card: () => Card | null;
  pickFirst: Labels["pickFirst"];
  parsed: () => number | null;
  typeFirst: Labels["typeFirst"];
  sets: (aturanStep: AturanStep) => [AturanStep["rows"][0]["set"], AturanStep["rows"][1]["set"]];
  notMember: Labels["notMember"];
  labels: Labels;
}

export const createRuleQuestions = ({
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
}: RuleQuestionsContext) => {
  const ask = (index: number) => {
    const aturanStep = astep();
    const check = aturanStep.checks[index];
    const [firstWord, secondWord] = words(aturanStep);
    const who = check.who === "amaq" ? whoAmaq : whoNur;
    Object.assign(state, {
      checking: index,
      buffer: "",
      far: { side: check.side, position: check.position, probe: null },
    });
    toast(
      fill(check.side === "top" ? checkTop : checkBottom, {
        who,
        wa: firstWord,
        wb: secondWord,
        n: number(check.position),
      }),
      "info"
    );
    synchronize();
  };

  const probe = (side: Side) => {
    const aturanStep = astep();
    const currentCard = card();
    if (!currentCard) return toast(pickFirst, "info");
    const position = parsed();
    if (position === null) return toast(typeFirst, "info");
    const probe = probeAt(currentCard.rule, sets(aturanStep), side, position);
    if (!probe)
      return toast(fill(notMember, { n: number(position), w: words(aturanStep)[side === "top" ? 0 : 1] }), "info");
    Object.assign(state, { far: { side, position, probe }, buffer: "" });
    toast(probeText(labels, words(aturanStep), side, position, probe), probe.kind === "ok" ? "info" : "bad");
    synchronize();
  };

  return { ask, probe };
};
