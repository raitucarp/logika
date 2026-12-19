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
  readonly stage: IsoStage;
  readonly tween: Tweener;
  readonly spec: Spec;
  readonly labels: Labels;
  readonly layout: Layout;
  readonly state: SessionState;
  readonly out: Outcomes;
  readonly boat: { readonly group: THREE.Group; readonly sailTo: (point: THREE.Vector3) => number };
  readonly marked: (cell: Cell) => boolean;
  readonly alive: () => boolean;
  readonly refresh: () => void;
  readonly onHoldLocked: () => void;
}

/** Where the boat stops to fish a crossing: just in front of it, so the net drops beside the hull. */
const berth = (layout: Layout, cell: Cell) => new THREE.Vector3(cell[1] + 0.2, 0, cell[0] + 0.5);

export function createCaster(castDeps: CastDeps) {
  const { stage, tween, spec, labels, layout, state, out, boat, marked, onHoldLocked, refresh, alive } = castDeps;

  const single = async (cell: Cell) => {
    const net = await castNet(stage, tween, boat.group.position, layout.cellPos(cell));
    if (!alive()) return;
    const reef = hazardAt(spec, cell);
    const school = schoolAt(state.remaining, cell);
    match({ reef, school })
      .with({ reef: P.nonNullable }, ({ reef: r }) => out.tear(cell, r))
      .with({ school: P.nonNullable }, ({ school: s }) => out.toast(out.catchSchool(s), "good"))
      .otherwise(() => out.miss(cell));
    await net.haul();
  };

  const sweep = async (c: Cell) => {
    const net = await sweepNet(stage, tween, layout, c);
    if (!alive()) return;
    const line = lineOf(spec, c);
    const reefCell = find(line, (cell) => !!hazardAt(spec, cell));
    const reefClue = reefCell ? hazardAt(spec, reefCell) : undefined;
    const caught = filter(state.remaining, (school) => some(line, (cell) => isEqual(cell, school.cell)));
    const name = lineText(TEX, spec, c);
    if (reefCell && reefClue) out.tear(reefCell, reefClue);
    forEach(caught, (school, index) => out.catchSchool(school, index * 0.12));
    match({ isReef: !!reefClue, n: caught.length })
      .with({ isReef: true }, () => out.toast(fill(labels.sweepTear, { line: name }), "bad"))
      .with({ n: 0 }, () => out.toast(fill(labels.sweepEmpty, { line: name }), "info"))
      .otherwise(({ n }) => out.toast(fill(labels.catchFill, { n, line: name }), "good"));
    await tween.wait(0.2 + caught.length * 0.12);
    await net.haul();
  };

  /** Validate the cast; returns a toast text when it cannot happen (nothing is spent then). */
  const refusal = (c: Cell | null) =>
    match({ c, isSweep: state.isSweep, isMarked: !!c && marked(c) })
      .with({ c: P.nullish }, () => labels.aimHint)
      .with({ isSweep: true }, () => (state.sweeps < 1 ? labels.noSweeps : ""))
      .with({ isMarked: true }, ({ c: cell }) => fill(labels.already, { pair: cell ? pairText(TEX, spec, cell) : "" }))
      .otherwise(() => (state.nets < 1 ? labels.noNets : ""));

  const cast = async () => {
    if (state.isBusy || state.isDone) return;
    const { aim } = state;
    const why = refusal(aim);
    if (why || !aim) {
      out.toast(why, "info");
      return;
    }
    if (spec.hold && !state.isHoldLocked) {
      state.isHoldLocked = true;
      onHoldLocked();
    }
    const isSweeping = state.isSweep;
    Object.assign(state, {
      isBusy: true,
      used: state.used + 1,
      nets: state.nets - (isSweeping ? 0 : 1),
      sweeps: state.sweeps - (isSweeping ? 1 : 0),
    });
    out.hud();
    refresh();
    await tween.wait(boat.sailTo(berth(layout, aim)) + 0.05);
    if (!alive()) return;
    await (isSweeping ? sweep(aim) : single(aim));
    if (!alive()) return;
    state.isBusy = false;
    if (isSweeping && state.sweeps < 1) state.isSweep = false;
    boat.sailTo(layout.boatHome);
    refresh();
    await out.settle();
  };

  return { cast };
}
