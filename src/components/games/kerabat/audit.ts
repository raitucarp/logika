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
  tween: Tweener;
  spec: Spec;
  labels: Labels;
  scene: Scene;
  state: SessionState;
  out: Outcome;
  reasons: Reasons;
  refresh: () => void;
  alive: () => boolean;
}

export function createAudit({ tween, spec, labels, scene, state, out, reasons, refresh, alive }: AuditDeps) {
  const proposals = spec.proposals ?? [];
  const judged = () => topIssues(issuesOf(spec.villagers, state.houses, relationNow(spec, state)));
  const idle = () => !state.busy && !state.done && state.phase === "audit";

  const intro = () => out.toast(fill(labels.auditIntro, { by: proposals[state.proposal]?.by ?? "" }), "info");

  const next = async () => {
    state.busy = true;
    state.sel = null;
    refresh();
    await tween.wait(1.6);
    if (!alive() || state.done) return;
    const ix = state.proposal + 1;
    if (ix >= proposals.length) return out.win();
    Object.assign(state, proposalState(spec, ix), { proposal: ix, busy: false });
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
    const hit = f.ids.has(id) ? find(f.top, (i) => i.ids.includes(id)) : undefined;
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
    const hit = find(f.top, (i) => i.house === plot || (i.kind === "split" && some(members, (m) => i.ids.includes(m))));
    if (hit) return right(explainIssue(labels, reasons, hit), scene.layout.plot(plot));
    out.penalize(fill(labels.auditWrongHouse, { house: members.length ? houseName(labels, members) : labels.emptyHouse }));
  };

  return { intro, approve, judgeFig, judgePlot };
}

export type Audit = ReturnType<typeof createAudit>;
