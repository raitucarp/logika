import type * as THREE from "three";
import { find, some } from "lodash-es";
import type { Tweener } from "../engine";
import type { Outcome } from "./outcome";
import { issuesOf, topIssues } from "./rules";
import type { Scene } from "./scene";
import { proposalState, relationNow } from "./state";
import { idOf } from "./hud-items";
import { type SessionState } from "./session-types";
import { explainIssue, fill, houseName, kindName, type Reasons } from "./text";
import type { Labels, Specification } from "./types";
import type { Issue } from "./rules";

/**
 * Audit levels: village clerks propose groupings. The player stamps a true
 * partition that fits the testimonies as valid, or points at its most basic
 * flaw: a villager left out, a villager in two houses, an empty house, kin
 * kept apart or strangers under one roof.
 */

export interface AuditDependencies {
  readonly tween: Tweener;
  readonly specification: Specification;
  readonly labels: Labels;
  readonly scene: Scene;
  readonly state: SessionState;
  readonly out: Outcome;
  readonly reasons: Reasons;
  readonly refresh: () => void;
  readonly alive: () => boolean;
}

export function createAudit({
  tween,
  specification,
  labels,
  scene,
  state,
  out,
  reasons,
  refresh,
  alive,
}: AuditDependencies) {
  const proposals = specification.proposals ?? [];
  const judged = () => topIssues(issuesOf(specification.villagers, state.houses, relationNow(specification, state)));
  const idle = () => !state.isBusy && !state.isDone && state.phase === "audit";

  const intro = () => out.toast(fill(labels.auditIntro, { by: proposals[state.proposal]?.by ?? "" }), "info");

  const next = async () => {
    state.isBusy = true;
    state.selected = null;
    refresh();
    await tween.wait(1.6);
    if (!alive() || state.isDone) return;
    const index = state.proposal + 1;
    if (index >= proposals.length) return out.win();
    Object.assign(state, proposalState(specification, index), { proposal: index, isBusy: false });
    state.why.clear();
    refresh();
    intro();
  };

  /** Stamp the grouping as valid. */
  const approve = () => {
    if (!idle()) return;
    const flaws = judged();
    if (!flaws.kind) {
      out.toast(fill(labels.auditValid, { by: proposals[state.proposal]?.by ?? "" }), "good");
      out.cheer(scene.layout.elder);
      return void next();
    }
    out.penalize(fill(labels.auditWrongValid, { kind: kindName(labels, flaws.kind) }));
  };

  const right = (text: string, at: THREE.Vector3 | null) => {
    out.toast(fill(labels.auditRight, { why: text }), "good");
    if (at) out.cheer(at);
    void next();
  };

  /** Point at a villager (in a house or left at the gate). */
  const judgeFigure = (key: string) => {
    if (!idle()) return;
    const id = idOf(key);
    const flaws = judged();
    const involvesVillager = ({ ids }: Issue) => ids.includes(id);
    const hit = flaws.ids.has(id) ? find(flaws.top, involvesVillager) : undefined;
    if (hit) return right(explainIssue(labels, reasons, hit), scene.figures.positionOf(key));
    out.penalize(fill(labels.auditWrongFigure, { x: id }));
  };

  /** Point at a house (the empty one, or one holding strangers). */
  const judgePlot = (plot: number) => {
    if (!idle()) return;
    const members = state.houses[plot];
    if (!members) return out.toast(labels.auditNoHouse, "info");
    const flaws = judged();
    const isHouseFlaw = ({ house, kind, ids }: Issue) => {
      const isFlawedMember = (member: string) => ids.includes(member);
      return house === plot || (kind === "split" && some(members, isFlawedMember));
    };
    // A house counts when the flaw sits in it, or when it holds part of a family kept apart.
    const hit = find(flaws.top, isHouseFlaw);
    if (hit) return right(explainIssue(labels, reasons, hit), scene.layout.plot(plot));
    out.penalize(
      fill(labels.auditWrongHouse, { house: members.length ? houseName(labels, members) : labels.emptyHouse })
    );
  };

  return { intro, approve, judgeFigure, judgePlot };
}

export type Audit = ReturnType<typeof createAudit>;
