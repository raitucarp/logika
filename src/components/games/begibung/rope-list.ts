import * as THREE from "three";
import { compact, find, flatMap, map } from "lodash-es";
import { match } from "ts-pattern";
import type { Rope } from "./ropes";
import type { Scene } from "./scene";
import { forward } from "./sets";
import type { SessionState } from "./state";
import type { AturanStep, Step } from "./types";

/**
 * The ropes to draw for the current state: the tied links of a finite step
 * (golden when locked, green once composed, faint for the boards behind the
 * straight links), or, for an endless step with a chosen rule, the rope of
 * every visible diner (faint into the fading end when its partner is out
 * of sight, a broken stub when the rule points outside the row), plus the
 * rope of the position being checked.
 */

const anchor = ({ layer }: Scene, row: number, id: string, toward: "up" | "down") => layer.rows[row]?.byId.get(id)?.anchor(toward) ?? null;

function ghostPoint(scene: Scene, row: number, isRight: boolean) {
  const rowPlan = scene.layer.plan?.rows.rows[row];
  const cell = find(rowPlan?.cells ?? [], { kind: "ghost", i: isRight ? 1 : -1 });
  return rowPlan && cell ? new THREE.Vector3(cell.x, 0.12, rowPlan.z - 0.3) : null;
}

function farPoint(scene: Scene, row: number, n: number, toward: "up" | "down") {
  const visible = anchor(scene, row, String(n), toward);
  if (visible) return visible;
  const far = scene.layer.rows[row]?.far;
  return far ? far.anchor(toward) : null;
}

function finiteRopes(step: Exclude<Step, AturanStep>, state: SessionState, scene: Scene): Rope[] {
  const sel = state.selected;
  return compact(
    map(state.links, ({ up, a, lo, b, isLocked }) => {
      const from = anchor(scene, up, a, "down");
      const to = anchor(scene, lo, b, "up");
      if (!from || !to) return null;
      const isStraight = lo - up === 2;
      const isHot = !!sel && ((sel.row === up && sel.id === a) || (sel.row === lo && sel.id === b));
      const tone = match(isLocked)
        .returnType<Rope["tone"]>()
        .when(() => isLocked, () => "locked")
        .when(() => isStraight, () => "chain")
        .when(() => state.chained, () => "faint")
        .when(() => isHot, () => "hot")
        .otherwise(() => "plain");
      const arrow = step.kind === "pasang" && state.isFlipped ? "from" : "to";
      return { from, to, tone: state.chained && !isStraight ? "faint" : tone, arrow } satisfies Rope;
    })
  );
}

function ruleRopes(step: AturanStep, state: SessionState, scene: Scene): Rope[] {
  const card = state.card === null ? null : step.cards[state.card];
  if (!card) return [];
  const top = scene.layer.rows[0];
  const stub = (from: THREE.Vector3): Rope => ({ from, to: from.clone().add(new THREE.Vector3(0, 0.05, 0.7)), tone: "bad", arrow: "to" });
  const shown = flatMap(top?.slots ?? [], (slot): Rope[] => {
    const probe = forward(card.rule, step.rows[1].set, Number(slot.id));
    const from = slot.anchor("down");
    if (probe.kind !== "ok") return [stub(from)];
    const near = anchor(scene, 1, String(probe.n), "up");
    const to = near ?? ghostPoint(scene, 1, probe.n > 0);
    return to ? [{ from, to, tone: near ? "plain" : "faint", arrow: "to" }] : [];
  });
  const { far } = state;
  const probe = far?.probe ?? null;
  const other = probe && (probe.kind === "ok" || probe.kind === "keluar") ? probe.n : null;
  if (!far || !probe || other === null) return shown;
  const [x, y] = far.side === "top" ? [far.n, other] : [other, far.n];
  const from = farPoint(scene, 0, x, "down");
  if (!from) return shown;
  const to = probe.kind === "ok" ? farPoint(scene, 1, y, "up") : null;
  return [...shown, to ? { from, to, tone: "hot", arrow: "to" } : stub(from)];
}

export const ropesFor = (step: Step, state: SessionState, scene: Scene): Rope[] =>
  step.kind === "aturan" ? ruleRopes(step, state, scene) : finiteRopes(step, state, scene);
