import * as THREE from "three";
import { filter, find, forEach, isEqual, some } from "lodash-es";
import { match, P } from "ts-pattern";
import type { IsoStage, Tweener } from "../engine";
import { castNet, sweepNet } from "./net";
import { fill, lineText, pairText, TEX } from "./notation";
import { hazardAt, lineOf, schoolAt, type Cell } from "./rules";
import type { Outcomes } from "./outcome";
import type { SessionState } from "./state";
import type { Layout } from "./layout";
import type { Labels, Spec } from "./types";

/** Casting: check resources, sail the boat over, throw the net and judge what it brings up. */

interface CastDeps {
  stage: IsoStage;
  tween: Tweener;
  spec: Spec;
  labels: Labels;
  layout: Layout;
  state: SessionState;
  out: Outcomes;
  boat: { group: THREE.Group; sailTo: (p: THREE.Vector3) => number };
  marked: (c: Cell) => boolean;
  alive: () => boolean;
  refresh: () => void;
  onHoldLocked: () => void;
}

/** Where the boat stops to fish a crossing: just in front of it, so the net drops beside the hull. */
const berth = (layout: Layout, c: Cell) => new THREE.Vector3(c[1] + 0.2, 0, c[0] + 0.5);

export function createCaster(d: CastDeps) {
  const { stage, tween, spec, labels, layout, state, out } = d;

  const single = async (c: Cell) => {
    const net = await castNet(stage, tween, d.boat.group.position, layout.cellPos(c));
    if (!d.alive()) return;
    const reef = hazardAt(spec, c);
    const school = schoolAt(state.remaining, c);
    match({ reef, school })
      .with({ reef: P.nonNullable }, ({ reef: r }) => out.tear(c, r))
      .with({ school: P.nonNullable }, ({ school: s }) => out.toast(out.catchSchool(s), "good"))
      .otherwise(() => out.miss(c));
    await net.haul();
  };

  const sweep = async (c: Cell) => {
    const net = await sweepNet(stage, tween, layout, c);
    if (!d.alive()) return;
    const line = lineOf(spec, c);
    const reefCell = find(line, (cell) => !!hazardAt(spec, cell));
    const reefClue = reefCell ? hazardAt(spec, reefCell) : undefined;
    const caught = filter(state.remaining, (s) => some(line, (cell) => isEqual(cell, s.cell)));
    const name = lineText(TEX, spec, c);
    if (reefCell && reefClue) out.tear(reefCell, reefClue);
    forEach(caught, (s, i) => out.catchSchool(s, i * 0.12));
    match({ reef: !!reefClue, n: caught.length })
      .with({ reef: true }, () => out.toast(fill(labels.sweepTear, { line: name }), "bad"))
      .with({ n: 0 }, () => out.toast(fill(labels.sweepEmpty, { line: name }), "info"))
      .otherwise(({ n }) => out.toast(fill(labels.catchFill, { n, line: name }), "good"));
    await tween.wait(0.2 + caught.length * 0.12);
    await net.haul();
  };

  /** Validate the cast; returns a toast text when it cannot happen (nothing is spent then). */
  const refusal = (c: Cell | null) =>
    match({ c, sweep: state.sweep, marked: !!c && d.marked(c) })
      .with({ c: P.nullish }, () => labels.aimHint)
      .with({ sweep: true }, () => (state.sweeps < 1 ? labels.noSweeps : ""))
      .with({ marked: true }, ({ c: cell }) => fill(labels.already, { pair: cell ? pairText(TEX, spec, cell) : "" }))
      .otherwise(() => (state.nets < 1 ? labels.noNets : ""));

  const cast = async () => {
    if (state.busy || state.done) return;
    const c = state.aim;
    const why = refusal(c);
    if (why || !c) {
      out.toast(why, "info");
      return;
    }
    if (spec.hold && !state.holdLocked) {
      state.holdLocked = true;
      d.onHoldLocked();
    }
    const sweeping = state.sweep;
    Object.assign(state, {
      busy: true,
      used: state.used + 1,
      nets: state.nets - (sweeping ? 0 : 1),
      sweeps: state.sweeps - (sweeping ? 1 : 0),
    });
    out.hud();
    d.refresh();
    await tween.wait(d.boat.sailTo(berth(layout, c)) + 0.05);
    if (!d.alive()) return;
    await (sweeping ? sweep(c) : single(c));
    if (!d.alive()) return;
    state.busy = false;
    if (sweeping && state.sweeps < 1) state.sweep = false;
    d.boat.sailTo(layout.boatHome);
    d.refresh();
    await out.settle();
  };

  return { cast };
}
