import { flatMap, includes } from "lodash-es";
import { match } from "ts-pattern";
import { trayScheme } from "./actions";
import type { Flow } from "./flow";
import { RULE_SAFE, ruleCode, witness } from "./candidates";
import { answerSteps, codeOf, itemAt, nums, unpair } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { decodeText, fill, itemText } from "./text";
import type { Labels, Spec, UjiStep } from "./types";

/**
 * Clicks on the tray and the Aman chest. A code order is answered by
 * picking its pair (a triple is unwrapped twice: first ⟨a, k⟩, then the
 * pair coded a). While a candidate rule is tested, a picked pair is sent
 * through the rule into its drawer; two pairs in one drawer prove the rule
 * is no pairing function, and Aman declares that it never collides.
 */
export function createPicks(spec: Spec, labels: Labels, state: SessionState, flow: Flow, scene: Scene) {
  const { toast, mistake, good, finish, idle } = flow;
  const name = (id: string) => itemText(labels, id);
  const cells = flatMap(scene.rows);
  const cellCode = (id: string) => codeOf(trayScheme(spec.scheme), id);

  const decode = (code: number, id: string) => {
    const steps = answerSteps(spec.scheme, code, cells);
    const answer = itemAt(spec.scheme, code) ?? "";
    const at = scene.where({ cell: id });
    const part = state.chain;
    if (!includes(steps[part] ?? [], id)) {
      const vars = { cell: name(id), cellCode: cellCode(id) ?? "", why: decodeText(labels, spec.scheme, code, part, answer) };
      return mistake(fill(labels.wrongCode, vars), { drawers: [], cells: [id], tone: "bad" }, at);
    }
    state.cellCodes = { ...state.cellCodes, [id]: cellCode(id) ?? code };
    state.chain += 1;
    const flash = { drawers: [], cells: [id], tone: "good" as const };
    if (state.chain < steps.length) {
      const [a, k] = unpair(code);
      toast(fill(labels.partCode, { code, a, k, why: decodeText(labels, spec.scheme, code, 0, answer) }), "good");
      return good(at, fill(labels.floatOk, { d: code }), flash);
    }
    const text = fill(labels.okCode, { code, item: name(answer), why: decodeText(labels, spec.scheme, code, part, answer) });
    void finish(text, flash, at);
  };

  const send = (step: UjiStep, id: string) => {
    if (includes(state.sent, id)) return toast(fill(labels.sentAlready, { item: name(id), d: state.cellCodes[id] ?? "" }), "info");
    const [n, m] = nums(id);
    const code = ruleCode(step.rule, n, m);
    const inside = state.placed[code] ?? [];
    const w = scene.layer.plan?.W ?? 10;
    Object.assign(state, {
      sent: [...state.sent, id],
      cellCodes: { ...state.cellCodes, [id]: code },
      placed: { ...state.placed, [code]: [...inside, id] },
      offset: Math.floor(code / w) * w,
    });
    const slot = code - state.offset;
    scene.layer.rack?.slots[slot]?.hop();
    const at = scene.where({ slot });
    if (inside.length === 0) return good(at, fill(labels.floatOk, { d: code }), { drawers: [code], cells: [id], tone: "good" });
    state.extra += Math.max(0, state.sent.length - step.par);
    flow.floatAt(at, labels.floatCrash, scene.palette.soga);
    const text = fill(labels.ujiCrash, { d: code, a: name(inside[0]), b: name(id), verdict: labels.rules[step.rule].verdict });
    void finish(text, { drawers: [code], cells: [inside[0], id], tone: "bad" }, at);
  };

  const clickCell = (id: string) => {
    if (!idle()) return;
    match(flow.step())
      .with({ kind: "tata" }, () => toast(labels.cellIdleTata, "info"))
      .with({ kind: "pesan" }, (s) => (s.code === undefined ? toast(labels.cellIdleAsk, "info") : decode(s.code, id)))
      .with({ kind: "uji" }, (s) => send(s, id))
      .exhaustive();
  };

  const aman = () => {
    const step = flow.step();
    if (!idle() || step.kind !== "uji") return;
    scene.desk.aman.bump();
    const verdict = labels.rules[step.rule].verdict;
    if (RULE_SAFE[step.rule]) {
      state.extra += Math.max(0, state.sent.length - step.par);
      return void finish(fill(labels.ujiSafe, { verdict }), null, scene.layer.plan?.aman ?? null);
    }
    const wit = spec.tray ? witness(step.rule, spec.tray) : null;
    const vars = { a: wit ? name(wit.a) : "", b: wit ? name(wit.b) : "", d: wit?.code ?? "", verdict };
    mistake(fill(labels.ujiWrongSafe, vars), { drawers: [], cells: wit ? [wit.a, wit.b] : [], tone: "bad" }, scene.layer.plan?.aman ?? null);
  };

  return { clickCell, aman };
}

export type Picks = ReturnType<typeof createPicks>;
