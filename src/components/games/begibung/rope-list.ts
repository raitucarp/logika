import * as THREE from "three";
import { compact, constant, find, flatMap, map } from "lodash-es";
import { match } from "ts-pattern";
import type { Rope } from "./ropes";
import type { Scene } from "./scene";
import { forward } from "./sets";
import type { SessionState } from "./state";
import type { AturanStep, Step } from "./types";
import type { Link } from "./links";

type Toward = "up" | "down";

interface Slot {
  id: string;
  anchor: (toward: Toward) => THREE.Vector3;
}

/**
 * The ropes to draw for the current state: the tied links of a finite step
 * (golden when locked, green once composed, faint for the boards behind the
 * straight links), or, for an endless step with a chosen rule, the rope of
 * every visible diner (faint into the fading end when its partner is out
 * of sight, a broken stub when the rule points outside the row), plus the
 * rope of the position being checked.
 */

const anchor = ({ layer }: Scene, row: number, id: string, toward: Toward) =>
  layer.rows[row]?.byId.get(id)?.anchor(toward) ?? null;

function ghostPoint(scene: Scene, row: number, isRight: boolean) {
  const rowPlan = scene.layer.plan?.rows.rows[row];
  const cell = find(rowPlan?.cells ?? [], { kind: "ghost", index: isRight ? 1 : -1 });
  return rowPlan && cell ? new THREE.Vector3(cell.x, 0.12, rowPlan.z - 0.3) : null;
}

function farPoint(scene: Scene, row: number, position: number, toward: Toward) {
  const visible = anchor(scene, row, String(position), toward);
  if (visible) return visible;
  const far = scene.layer.rows[row]?.far;
  return far ? far.anchor(toward) : null;
}

function finiteRopes(step: Exclude<Step, AturanStep>, state: SessionState, scene: Scene): Rope[] {
  const selected = state.selected;
  const createFiniteRope = ({ up, first, lower, second, isLocked }: Link) => {
    const from = anchor(scene, up, first, "down");
    const to = anchor(scene, lower, second, "up");
    if (!from || !to) return null;
    const isStraight = lower - up === 2;
    const isHot =
      !!selected &&
      ((selected.row === up && selected.id === first) || (selected.row === lower && selected.id === second));
    const tone = match(isLocked)
      .returnType<Rope["tone"]>()
      .when(constant(isLocked), constant("locked"))
      .when(constant(isStraight), constant("chain"))
      .when(constant(state.chained), constant("faint"))
      .when(constant(isHot), constant("hot"))
      .otherwise(constant("plain"));
    const arrow = step.kind === "pasang" && state.isFlipped ? "from" : "to";
    return { from, to, tone: state.chained && !isStraight ? "faint" : tone, arrow } satisfies Rope;
  };
  return compact(map(state.links, createFiniteRope));
}

function ruleRopes(step: AturanStep, state: SessionState, scene: Scene): Rope[] {
  const card = state.card === null ? null : step.cards[state.card];
  if (!card) return [];
  const top = scene.layer.rows[0];
  const stub = (from: THREE.Vector3): Rope => ({
    from,
    to: from.clone().add(new THREE.Vector3(0, 0.05, 0.7)),
    tone: "bad",
    arrow: "to",
  });
  const createRuleRopes = (slot: Slot): Rope[] => {
    const probe = forward(card.rule, step.rows[1].set, Number(slot.id));
    const from = slot.anchor("down");
    if (probe.kind !== "ok") return [stub(from)];
    const near = anchor(scene, 1, String(probe.partner), "up");
    const to = near ?? ghostPoint(scene, 1, probe.partner > 0);
    return to ? [{ from, to, tone: near ? "plain" : "faint", arrow: "to" }] : [];
  };
  const shown = flatMap(top?.slots ?? [], createRuleRopes);
  const { far } = state;
  const probe = far?.probe ?? null;
  const other = probe && (probe.kind === "ok" || probe.kind === "keluar") ? probe.partner : null;
  if (!far || !probe || other === null) return shown;
  const [x, y] = far.side === "top" ? [far.position, other] : [other, far.position];
  const from = farPoint(scene, 0, x, "down");
  if (!from) return shown;
  const to = probe.kind === "ok" ? farPoint(scene, 1, y, "up") : null;
  return [...shown, to ? { from, to, tone: "hot", arrow: "to" } : stub(from)];
}

export const ropesFor = (step: Step, state: SessionState, scene: Scene): Rope[] =>
  step.kind === "aturan" ? ruleRopes(step, state, scene) : finiteRopes(step, state, scene);
