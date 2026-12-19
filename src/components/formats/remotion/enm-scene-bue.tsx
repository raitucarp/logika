"use client";

import React from "react";
import { grow } from "./prop-scene-kit";
import { Stamp } from "./fng-scene-kit";
import { ENM_VIEW, GallerySvg, HUE, MistDefs, RunnerSvg, doorX, type DoorState } from "./enm-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const CELL = 56;
const FROM = 0;
const TO = 12;
const X = 60;
const ROWS = [118, 268];
const ODD_FROM = 34;
const ODD_STEP = 6;
const EVEN_FROM = 74;
const EVEN_STEP = 3;

const fill = (template: string | undefined, slot: string, v: number) => (template ?? `{{${slot}}}`).replace(`{{${slot}}}`, String(v));

/**
 * Babak 2: Bue Itak's two orders. Top, counting down from "the last door": every door gets only a question
 * mark, for the list …, 3, 2, 1 has no first turn. Bottom, odd doors first: they are called 1, 2, 3, …, but
 * the even doors wait at ∞ + 1, ∞ + 2, …, never at a finite turn.
 */
export function BueScene({ frame, t }: ActProps) {
  const askP = grow(frame, 8, 16);
  const countdown = (d: number): DoorState => (d >= 1 && askP > 0 ? { kind: "unknown", badge: t.unknownBadge ?? "?" } : { kind: "dark" });
  const oddTurn = (d: number) => (d + 1) / 2;
  const oddsEvens = (d: number): DoorState => {
    if (d < 1) return { kind: "dark" };
    if (d % 2 !== 0) {
      const p = grow(frame, ODD_FROM + oddTurn(d) * ODD_STEP, ODD_FROM + oddTurn(d) * ODD_STEP + 4);
      return p > 0 ? { kind: "lit", badge: fill(t.turnBadge, "n", oddTurn(d)), p } : { kind: "dark" };
    }
    const p = grow(frame, EVEN_FROM + (d / 2) * EVEN_STEP, EVEN_FROM + (d / 2) * EVEN_STEP + 4);
    return p > 0 ? { kind: "late", badge: fill(t.lateBadge, "k", d / 2), p } : { kind: "dark" };
  };
  /** Bue Itak's runner never finds the last door: he drifts right into the mist. */
  const seekX = doorX(X, CELL, FROM, 0) + grow(frame, 10, 90) * (TO + 1) * CELL;
  const oddAt = Math.max(1, Math.min(11, 2 * Math.floor((frame - ODD_FROM) / ODD_STEP) - 1));
  const oddRunner = frame >= ODD_FROM && frame < EVEN_FROM ? <RunnerSvg x={doorX(X, CELL, FROM, oddAt) + 20} y={ROWS[1]} /> : null;
  return (
    <svg viewBox={ENM_VIEW} style={FULL_SIZE}>
      <MistDefs />
      <GallerySvg x={X} y={ROWS[0]} cell={CELL} from={FROM} to={TO} stateOf={countdown} title={t.rowCountdown} />
      <GallerySvg x={X} y={ROWS[1]} cell={CELL} from={FROM} to={TO} stateOf={oddsEvens} title={t.rowOddsEvens} />
      <g opacity={1 - grow(frame, 80, 92)}><RunnerSvg x={seekX} y={ROWS[0]} /></g>
      {oddRunner}
      <text x={X + 13 * CELL} y={ROWS[0] - 93} textAnchor="end" fill={HUE.warn} fontSize="16" fontWeight="bold" opacity={grow(frame, 20, 28)}>{t.countdownList}</text>
      <Stamp x={700} y={ROWS[0] + 36} text={t.noFirstStamp} color={HUE.warn} p={grow(frame, 50, 58)} />
      <Stamp x={700} y={ROWS[1] + 40} text={t.lateStamp} color={HUE.warn} p={grow(frame, 98, 106)} />
    </svg>
  );
}
