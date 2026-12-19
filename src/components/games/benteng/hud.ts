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
  isFast: boolean;
  isPaused: boolean;
}

const seconds = (n: number, { valueSeconds }: Labels) => fill(valueSeconds, { n: Math.ceil(n) });

function timer(state: SimState, labels: Labels): HudItem | null {
  const waves = state.spec.waves.length;
  const isWaiting = state.wave < waves && state.queue.length === 0 && finiteLeft(state) === 0;
  return match({ isWaiting, survive: state.survive })
    .with({ isWaiting: true }, () => ({ label: labels.hudNext, value: seconds(Math.max(0, state.countdown), labels) }))
    .with({ survive: null }, () => null)
    .otherwise(({ survive }) => ({ label: labels.hudSurvive, value: seconds(survive ?? 0, labels), tone: "warn" as const }));
}

export function hudItems(state: SimState, ui: UiState, labels: Labels): HudItem[] {
  const { spec } = state;
  const pick = ui.pick === null ? labels.valueNone : towerName(spec.towers[ui.pick], labels);
  const speed = match(ui)
    .with({ isPaused: true }, () => labels.speedPaused)
    .with({ isFast: true }, () => labels.speedFast)
    .otherwise(() => labels.speedNormal);
  return compact([
    { label: labels.hudLives, value: `${state.lives}/${spec.lives}`, tone: state.lives <= 2 ? ("bad" as const) : ("good" as const) },
    { label: labels.hudCoins, value: String(state.coins) },
    { label: labels.hudWave, value: fill(labels.valueWave, { i: state.wave, n: spec.waves.length }) },
    timer(state, labels),
    { label: labels.hudPick, value: pick },
    { label: labels.hudSpeed, value: speed, tone: ui.isPaused ? ("warn" as const) : ("default" as const) },
  ]);
}
