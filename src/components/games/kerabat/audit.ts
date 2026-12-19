import type * as THREE from "three";
import { find, some } from "lodash-es";
import type { Tweener } from "../engine";
import type { Outcome } from "./outcome";
import { issuesOf, topIssues } from "./rules";
import type { Scene } from "./scene";
import { idOf, proposalState, relationNow, type SessionState } from "./state";
import { explainIssue, fill, houseName, kindName, type Reasons } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Audit levels: village clerks propose groupings. The player stamps a true
 * partition that fits the testimonies as valid, or points at its most basic
 * flaw: a villager left out, a villager in two houses, an empty house, kin
 * kept apart or strangers under one roof.
 */

export interface AuditDeps {
  readonly tween: Tweener;
  readonly spec: Spec;
  readonly labels: Labels;
  readonly scene: Scene;
  readonly state: SessionState;
  readonly out: Outcome;
  readonly reasons: Reasons;
  readonly refresh: () => void;
  readonly alive: () => boolean;
}

export function createAudit({ tween, spec, labels, scene, state, out, reasons, refresh, alive }: AuditDeps) {
  const proposals = spec.proposals ?? [];
  const judged = () => topIssues(issuesOf(spec.villagers, state.houses, relationNow(spec, state)));
  const idle = () => !state.isBusy && !state.isDone && state.phase === "audit";

  const intro = () => out.toast(fill(labels.auditIntro, { by: proposals[state.proposal]?.by ?? "" }), "info");

  const next = async () => {
    state.isBusy = true;
    state.sel = null;
    refresh();
    await tween.wait(1.6);
    if (!alive() || state.isDone) return;
    const ix = state.proposal + 1;
    if (ix >= proposals.length) return out.win();
    Object.assign(state, proposalState(spec, ix), { proposal: ix, isBusy: false });
    state.why.clear();
    refresh();
    intro();
  };

  /** Stamp the grouping as valid. */
  const approve = () => {
    if (!idle()) return;
    const f = judged();
    if (!f.kind) {
      out.toast(fill(labels.auditValid, { by: proposals[state.proposal]?.by ?? "" }), "good");
      out.cheer(scene.layout.elder);
      return void next();
    }
    out.penalize(fill(labels.auditWrongValid, { kind: kindName(labels, f.kind) }));
  };

  const right = (text: string, at: THREE.Vector3 | null) => {
    out.toast(fill(labels.auditRight, { why: text }), "good");
    if (at) out.cheer(at);
    void next();
  };

  /** Point at a villager (in a house or left at the gate). */
  const judgeFig = (key: string) => {
    if (!idle()) return;
    const id = idOf(key);
    const f = judged();
    const hit = f.ids.has(id) ? find(f.top, ({ ids }) => ids.includes(id)) : undefined;
    if (hit) return right(explainIssue(labels, reasons, hit), scene.figures.positionOf(key));
    out.penalize(fill(labels.auditWrongFig, { x: id }));
  };

  /** Point at a house (the empty one, or one holding strangers). */
  const judgePlot = (plot: number) => {
    if (!idle()) return;
    const members = state.houses[plot];
    if (!members) return out.toast(labels.auditNoHouse, "info");
    const f = judged();
    // A house counts when the flaw sits in it, or when it holds part of a family kept apart.
    const hit = find(f.top, ({ house, kind, ids }) => house === plot || (kind === "split" && some(members, (member) => ids.includes(member))));
    if (hit) return right(explainIssue(labels, reasons, hit), scene.layout.plot(plot));
    out.penalize(fill(labels.auditWrongHouse, { house: members.length ? houseName(labels, members) : labels.emptyHouse }));
  };

  return { intro, approve, judgeFig, judgePlot };
}

export type Audit = ReturnType<typeof createAudit>;
