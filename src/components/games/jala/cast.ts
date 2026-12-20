import * as THREE from "three";
import { constant, filter, find, forEach, isEqual, some } from "lodash-es";
import { match, P } from "ts-pattern";
import type { IsometricStage, Tweener } from "../engine";
import { castNet, sweepNet } from "./net";
import { fill, lineText, pairText, TEX } from "./notation";
import { hazardAt, lineOf, schoolAt, type Cell } from "./rules";
import type { Outcomes } from "./outcome";
import type { SessionState } from "./state";
import type { Layout } from "./layout";
import type { Labels, Specification, ClueSpecification } from "./types";
import type { School } from "./rules";

interface WhenWithReefInput {
  reef: ClueSpecification;
}

interface WhenWithSchoolInput {
  school: School;
}

interface OtherwiseCaughtInput {
  length: number;
}

interface WhenMarkedInput {
  targetCell: Cell | null;
}

/** Casting: check resources, sail the boat over, throw the net and judge what it brings up. */

interface CastDependencies {
  readonly stage: IsometricStage;
  readonly tween: Tweener;
  readonly specification: Specification;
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

export function createCaster(castDependencies: CastDependencies) {
  const { stage, tween, specification, labels, layout, state, out, boat, marked, onHoldLocked, refresh, alive } =
    castDependencies;

  const single = async (cell: Cell) => {
    const net = await castNet(stage, tween, boat.group.position, layout.cellPosition(cell));
    if (!alive()) return;
    const reef = hazardAt(specification, cell);
    const school = schoolAt(state.remaining, cell);
    const whenWithReef = ({ reef: clue }: WhenWithReefInput) => out.tear(cell, clue);
    const whenWithSchool = ({ school }: WhenWithSchoolInput) => out.toast(out.catchSchool(school), "good");
    const otherwiseMiss = () => out.miss(cell);
    match({ reef, school })
      .with({ reef: P.nonNullable }, whenWithReef)
      .with({ school: P.nonNullable }, whenWithSchool)
      .otherwise(otherwiseMiss);
    await net.haul();
  };

  const sweep = async (cell: Cell) => {
    const net = await sweepNet(stage, tween, layout, cell);
    if (!alive()) return;
    const line = lineOf(specification, cell);
    const isReefCell = (cell: Cell) => !!hazardAt(specification, cell);
    const reefCell = find(line, isReefCell);
    const reefClue = reefCell ? hazardAt(specification, reefCell) : undefined;
    const isSchoolOnLine = (school: School) => {
      const isEqualCell = (cell: Cell) => isEqual(cell, school.cell);
      return some(line, isEqualCell);
    };
    const caught = filter(state.remaining, isSchoolOnLine);
    const name = lineText(TEX, specification, cell);
    if (reefCell && reefClue) out.tear(reefCell, reefClue);
    const catchInTurn = (school: School, index: number) => out.catchSchool(school, index * 0.12);
    forEach(caught, catchInTurn);
    const whenReef = () => out.toast(fill(labels.sweepTear, { line: name }), "bad");
    const whenLengthZero = () => out.toast(fill(labels.sweepEmpty, { line: name }), "info");
    const otherwiseCaught = ({ length }: OtherwiseCaughtInput) =>
      out.toast(fill(labels.catchFill, { n: length, line: name }), "good");
    match({ isReef: !!reefClue, length: caught.length })
      .with({ isReef: true }, whenReef)
      .with({ length: 0 }, whenLengthZero)
      .otherwise(otherwiseCaught);
    await tween.wait(0.2 + caught.length * 0.12);
    await net.haul();
  };

  /** Validate the cast; returns a toast text when it cannot happen (nothing is spent then). */
  const refusal = (targetCell: Cell | null) => {
    const whenSweep = () => (state.sweeps < 1 ? labels.noSweeps : "");
    const whenMarked = ({ targetCell: cell }: WhenMarkedInput) =>
      fill(labels.already, { pair: cell ? pairText(TEX, specification, cell) : "" });
    const otherwiseCheckNets = () => (state.nets < 1 ? labels.noNets : "");
    return match({ targetCell, isSweep: state.isSweep, isMarked: !!targetCell && marked(targetCell) })
      .with({ targetCell: P.nullish }, constant(labels.aimHint))
      .with({ isSweep: true }, whenSweep)
      .with({ isMarked: true }, whenMarked)
      .otherwise(otherwiseCheckNets);
  };

  const cast = async () => {
    if (state.isBusy || state.isDone) return;
    const { aim } = state;
    const why = refusal(aim);
    if (why || !aim) {
      out.toast(why, "info");
      return;
    }
    if (specification.hold && !state.isHoldLocked) {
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
