"use client";

import React from "react";
import { grow } from "./prop-scene-kit-parts";
import { Stamp } from "./function-graph-scene-kit";
import { MistDefinitions, RunnerSvg } from "./enumeration-scene-kit";
import { GallerySvg } from "./enumeration-scene-gallery";
import { ENUMERATION_VIEW, HUE, doorX, type DoorState } from "./enumeration-scene-kit-parts";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import { replace } from "lodash-es";
import * as Drawing from "@/components/ui/Drawing";

const CELL = 56;
const FROM = 0;
const TO = 12;
const X = 60;
const ROWS = [118, 268];
const ODD_FROM = 34;
const ODD_STEP = 6;
const EVEN_FROM = 74;
const EVEN_STEP = 3;

const fill = (template: string | undefined, slot: string, number: number) =>
  replace(template ?? `{{${slot}}}`, `{{${slot}}}`, String(number));

const BUE_SCENE = {
  countdownText: {
    x: X + 13 * CELL,
    y: ROWS[0] - 93,
    textAnchor: "end",
    fill: HUE.warn,
    fontSize: "16",
    fontWeight: "bold",
  },
  noFirstStamp: { x: 700, y: ROWS[0] + 36, color: HUE.warn },
  lateStamp: { x: 700, y: ROWS[1] + 40, color: HUE.warn },
} as const;

/**
 * Babak 2: Bue Itak's two orders. Top, counting down from "the last door": every door gets only a question
 * mark, for the list …, 3, 2, 1 has no first turn. Bottom, odd doors first: they are called 1, 2, 3, …, but
 * the even doors wait at ∞ + 1, ∞ + 2, …, never at a finite turn.
 */
export function BueScene({ frame, labels }: ActionProps) {
  const askProgress = grow(frame, 8, 16);
  const countdown = (door: number): DoorState =>
    door >= 1 && askProgress > 0 ? { kind: "unknown", badge: labels.unknownBadge ?? "?" } : { kind: "dark" };
  const oddTurn = (door: number) => (door + 1) / 2;
  const oddsEvens = (door: number): DoorState => {
    if (door < 1) return { kind: "dark" };
    if (door % 2 !== 0) {
      const oddProgress = grow(frame, ODD_FROM + oddTurn(door) * ODD_STEP, ODD_FROM + oddTurn(door) * ODD_STEP + 4);
      return oddProgress > 0
        ? { kind: "lit", badge: fill(labels.turnBadge, "n", oddTurn(door)), progress: oddProgress }
        : { kind: "dark" };
    }
    const evenProgress = grow(frame, EVEN_FROM + (door / 2) * EVEN_STEP, EVEN_FROM + (door / 2) * EVEN_STEP + 4);
    return evenProgress > 0
      ? { kind: "late", badge: fill(labels.lateBadge, "k", door / 2), progress: evenProgress }
      : { kind: "dark" };
  };
  /** Bue Itak's runner never finds the last door: he drifts right into the mist. */
  const seekX = doorX(X, CELL, FROM, 0) + grow(frame, 10, 90) * (TO + 1) * CELL;
  const oddAt = Math.max(1, Math.min(11, 2 * Math.floor((frame - ODD_FROM) / ODD_STEP) - 1));
  const oddStandX = doorX(X, CELL, FROM, oddAt) + 20;
  const oddRunner = frame >= ODD_FROM && frame < EVEN_FROM ? <RunnerSvg x={oddStandX} y={ROWS[1]} /> : null;
  const seekerGroupOpacity = 1 - grow(frame, 80, 92);
  const countdownTextOpacity = grow(frame, 20, 28);
  const noFirstStampProgress = grow(frame, 50, 58);
  const lateStampProgress = grow(frame, 98, 106);
  return (
    <Drawing.Canvas viewBox={ENUMERATION_VIEW} style={FULL_SIZE}>
      <MistDefinitions />
      <GallerySvg x={X} y={ROWS[0]} cell={CELL} from={FROM} to={TO} stateOf={countdown} title={labels.rowCountdown} />
      <GallerySvg x={X} y={ROWS[1]} cell={CELL} from={FROM} to={TO} stateOf={oddsEvens} title={labels.rowOddsEvens} />
      <Drawing.Group opacity={seekerGroupOpacity}>
        <RunnerSvg x={seekX} y={ROWS[0]} />
      </Drawing.Group>
      {oddRunner}
      <Drawing.Text {...BUE_SCENE.countdownText} opacity={countdownTextOpacity}>
        {labels.countdownList}
      </Drawing.Text>
      <Stamp {...BUE_SCENE.noFirstStamp} text={labels.noFirstStamp} progress={noFirstStampProgress} />
      <Stamp {...BUE_SCENE.lateStamp} text={labels.lateStamp} progress={lateStampProgress} />
    </Drawing.Canvas>
  );
}
