import { compact, constant } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine/types";
import { finiteLeft } from "./combat";
import { fill } from "./rules";
import { towerName } from "./tower-name";
import type { SimulationState } from "./simulation-types";
import type { Labels } from "./types";

interface OtherwiseSurvivingInput {
  survive: number | null;
}

/** HUD rows from the live state: lives, shells, wave, timer, chosen tower, speed. */

export interface UiState {
  pick: number | null;
  isFast: boolean;
  isPaused: boolean;
}

const seconds = (duration: number, { valueSeconds }: Labels) => fill(valueSeconds, { n: Math.ceil(duration) });

function timer(state: SimulationState, labels: Labels): HudItem | null {
  const waves = state.specification.waves.length;
  const isWaiting = state.wave < waves && state.queue.length === 0 && finiteLeft(state) === 0;
  const whenWaiting = () => ({ label: labels.hudNext, value: seconds(Math.max(0, state.countdown), labels) });
  const otherwiseSurviving = ({ survive }: OtherwiseSurvivingInput) => ({
    label: labels.hudSurvive,
    value: seconds(survive ?? 0, labels),
    tone: "warn" as const,
  });
  return match({ isWaiting, survive: state.survive })
    .with({ isWaiting: true }, whenWaiting)
    .with({ survive: null }, constant(null))
    .otherwise(otherwiseSurviving);
}

export function hudItems(state: SimulationState, ui: UiState, labels: Labels): HudItem[] {
  const { specification } = state;
  const pick = ui.pick === null ? labels.valueNone : towerName(specification.towers[ui.pick], labels);
  const speed = match(ui)
    .with({ isPaused: true }, constant(labels.speedPaused))
    .with({ isFast: true }, constant(labels.speedFast))
    .otherwise(constant(labels.speedNormal));
  return compact([
    {
      label: labels.hudLives,
      value: `${state.lives}/${specification.lives}`,
      tone: state.lives <= 2 ? ("bad" as const) : ("good" as const),
    },
    { label: labels.hudCoins, value: String(state.coins) },
    { label: labels.hudWave, value: fill(labels.valueWave, { i: state.wave, n: specification.waves.length }) },
    timer(state, labels),
    { label: labels.hudPick, value: pick },
    { label: labels.hudSpeed, value: speed, tone: ui.isPaused ? ("warn" as const) : ("default" as const) },
  ]);
}
