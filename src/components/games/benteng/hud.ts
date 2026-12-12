import { compact } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine/types";
import { finiteLeft } from "./combat";
import { fill } from "./rules";
import { towerName } from "./shop";
import type { SimState } from "./sim-types";
import type { Labels } from "./types";

/** HUD rows from the live state: lives, shells, wave, timer, chosen tower, speed. */

export interface UiState {
  pick: number | null;
  fast: boolean;
  paused: boolean;
}

const seconds = (n: number, labels: Labels) => fill(labels.valueSeconds, { n: Math.ceil(n) });

function timer(state: SimState, labels: Labels): HudItem | null {
  const waves = state.spec.waves.length;
  const waiting = state.wave < waves && state.queue.length === 0 && finiteLeft(state) === 0;
  return match({ waiting, survive: state.survive })
    .with({ waiting: true }, () => ({ label: labels.hudNext, value: seconds(Math.max(0, state.countdown), labels) }))
    .with({ survive: null }, () => null)
    .otherwise(({ survive }) => ({ label: labels.hudSurvive, value: seconds(survive ?? 0, labels), tone: "warn" as const }));
}

export function hudItems(state: SimState, ui: UiState, labels: Labels): HudItem[] {
  const pick = ui.pick === null ? labels.valueNone : towerName(state.spec.towers[ui.pick], labels);
  const speed = match(ui)
    .with({ paused: true }, () => labels.speedPaused)
    .with({ fast: true }, () => labels.speedFast)
    .otherwise(() => labels.speedNormal);
  return compact([
    { label: labels.hudLives, value: `${state.lives}/${state.spec.lives}`, tone: state.lives <= 2 ? ("bad" as const) : ("good" as const) },
    { label: labels.hudCoins, value: String(state.coins) },
    { label: labels.hudWave, value: fill(labels.valueWave, { i: state.wave, n: state.spec.waves.length }) },
    timer(state, labels),
    { label: labels.hudPick, value: pick },
    { label: labels.hudSpeed, value: speed, tone: ui.paused ? ("warn" as const) : ("default" as const) },
  ]);
}
