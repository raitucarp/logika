import { flatMap, includes } from "lodash-es";
import { match } from "ts-pattern";
import { trayScheme } from "./actions";
import type { Flow } from "./flow";
import { RULE_SAFE, ruleCode, witness } from "./candidates";
import { answerSteps } from "./rules";
import { codeOf, itemAt, numbers, unpair } from "./cabinet-codes";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { decodeText, fill, itemText } from "./text";
import type { Labels, Specification, UjiStep, PesanStep } from "./types";

/**
 * Clicks on the tray and the Aman chest. A code order is answered by
 * picking its pair (a triple is unwrapped twice: first ⟨a, k⟩, then the
 * pair coded a). While a candidate rule is tested, a picked pair is sent
 * through the rule into its drawer; two pairs in one drawer prove the rule
 * is no pairing function, and Aman declares that it never collides.
 */
export function createPicks(
  specification: Specification,
  labels: Labels,
  state: SessionState,
  flow: Flow,
  scene: Scene
) {
  const { rows, where, layer, palette, desk } = scene;
  const {
    wrongCode,
    partCode,
    floatOk,
    okCode,
    sentAlready,
    floatCrash,
    ujiCrash,
    rules,
    cellIdleTata,
    cellIdleAsk,
    ujiSafe,
    ujiWrongSafe,
  } = labels;
  const { scheme } = specification;
  const { toast, mistake, good, finish, idle, floatAt } = flow;
  const name = (id: string) => itemText(labels, id);
  const cells = flatMap(rows);
  const cellCode = (id: string) => codeOf(trayScheme(scheme), id);

  const decode = (code: number, id: string) => {
    const steps = answerSteps(scheme, code, cells);
    const answer = itemAt(scheme, code) ?? "";
    const at = where({ cell: id });
    const part = state.chain;
    if (!includes(steps[part] ?? [], id)) {
      const variables = {
        cell: name(id),
        cellCode: cellCode(id) ?? "",
        why: decodeText(labels, scheme, code, part, answer),
      };
      return mistake(fill(wrongCode, variables), { drawers: [], cells: [id], tone: "bad" }, at);
    }
    state.cellCodes = { ...state.cellCodes, [id]: cellCode(id) ?? code };
    state.chain += 1;
    const flash = { drawers: [], cells: [id], tone: "good" as const };
    if (state.chain < steps.length) {
      const [innerCode, thirdNumber] = unpair(code);
      toast(
        fill(partCode, { code, a: innerCode, k: thirdNumber, why: decodeText(labels, scheme, code, 0, answer) }),
        "good"
      );
      return good(at, fill(floatOk, { d: code }), flash);
    }
    const text = fill(okCode, { code, item: name(answer), why: decodeText(labels, scheme, code, part, answer) });
    void finish(text, flash, at);
  };

  const send = ({ rule, targetSends }: UjiStep, id: string) => {
    if (includes(state.sent, id))
      return toast(fill(sentAlready, { item: name(id), d: state.cellCodes[id] ?? "" }), "info");
    const [row, column] = numbers(id);
    const code = ruleCode(rule, row, column);
    const inside = state.placed[code] ?? [];
    const width = layer.plan?.visibleDrawers ?? 10;
    Object.assign(state, {
      sent: [...state.sent, id],
      cellCodes: { ...state.cellCodes, [id]: code },
      placed: { ...state.placed, [code]: [...inside, id] },
      offset: Math.floor(code / width) * width,
    });
    const slot = code - state.offset;
    layer.rack?.slots[slot]?.hop();
    const at = where({ slot });
    if (inside.length === 0)
      return good(at, fill(floatOk, { d: code }), { drawers: [code], cells: [id], tone: "good" });
    state.extra += Math.max(0, state.sent.length - targetSends);
    floatAt(at, floatCrash, palette.soga);
    const text = fill(ujiCrash, { d: code, a: name(inside[0]), b: name(id), verdict: rules[rule].verdict });
    void finish(text, { drawers: [code], cells: [inside[0], id], tone: "bad" }, at);
  };

  const clickCell = (id: string) => {
    if (!idle()) return;
    const whenTata = () => toast(cellIdleTata, "info");
    const whenPesan = ({ code }: PesanStep) => (code === undefined ? toast(cellIdleAsk, "info") : decode(code, id));
    const whenUji = (ujiStep: UjiStep) => send(ujiStep, id);
    match(flow.step())
      .with({ kind: "tata" }, whenTata)
      .with({ kind: "pesan" }, whenPesan)
      .with({ kind: "uji" }, whenUji)
      .exhaustive();
  };

  const aman = () => {
    const step = flow.step();
    if (!idle() || step.kind !== "uji") return;
    desk.aman.bump();
    const verdict = rules[step.rule].verdict;
    if (RULE_SAFE[step.rule]) {
      state.extra += Math.max(0, state.sent.length - step.targetSends);
      return void finish(fill(ujiSafe, { verdict }), null, layer.plan?.aman ?? null);
    }
    const wit = specification.tray ? witness(step.rule, specification.tray) : null;
    const variables = {
      a: wit ? name(wit.firstPair) : "",
      b: wit ? name(wit.secondPair) : "",
      d: wit?.code ?? "",
      verdict,
    };
    mistake(
      fill(ujiWrongSafe, variables),
      { drawers: [], cells: wit ? [wit.firstPair, wit.secondPair] : [], tone: "bad" },
      layer.plan?.aman ?? null
    );
  };

  return { clickCell, aman };
}

export type Picks = ReturnType<typeof createPicks>;
