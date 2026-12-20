import { useCallback, useRef } from "react";
import { join, map, round } from "lodash-es";
import { match } from "ts-pattern";
import type { GameLevel } from "@/data/games/types";
import { trackActivity } from "@/lib/analytics/activity";
import type { EventParams } from "@/lib/analytics/track";
import type { GameEvent, HudItem, ToastTone } from "./engine/types";

const MILLISECONDS_PER_SECOND = 1_000;
const NO_HUD_ITEMS: readonly HudItem[] = [];

interface GameRun {
  readonly startedAt: number;
  readonly attempt: number;
  readonly hudItems: readonly HudItem[];
}

const FIRST_RUN: GameRun = { startedAt: 0, attempt: 0, hudItems: NO_HUD_ITEMS };

type ReportedLevel = Pick<GameLevel<unknown>, "id" | "name">;
type GameEventOf<EventType extends GameEvent["type"]> = Extract<GameEvent, { readonly type: EventType }>;

/** A good or bad toast answers a move; any other one is a hint. */
const TOAST_ACTIONS: Readonly<Record<ToastTone, string>> = {
  good: "move_right",
  bad: "move_wrong",
  info: "hint_shown",
};

/** The counters on the board, such as "Langkah 5 · Sisa 2". */
const counterOf = ({ label, value }: HudItem) => `${label} ${value}`;
const scoreboardOf = (hudItems: readonly HudItem[]) => join(map(hudItems, counterOf), " · ");

/** Reports how a level is played: each start, each right or wrong move, and how it ended with its score. */
export function useGameReport({ id, name }: ReportedLevel, levelIndex: number) {
  const runRef = useRef(FIRST_RUN);
  const report = useCallback(
    (action: string, params: EventParams = {}) => {
      const level = {
        level_id: id,
        level_name: name,
        level_number: levelIndex + 1,
      };
      const { attempt } = runRef.current;
      trackActivity(action, { ...level, attempt, ...params });
    },
    [id, name, levelIndex]
  );

  const reportStart = () => {
    const { attempt } = runRef.current;
    runRef.current = {
      startedAt: performance.now(),
      attempt: attempt + 1,
      hudItems: NO_HUD_ITEMS,
    };
    report("level_start");
  };

  const reportGameEvent = useCallback(
    (gameEvent: GameEvent) => {
      const { startedAt, hudItems } = runRef.current;
      const result = {
        duration_seconds: round((performance.now() - startedAt) / MILLISECONDS_PER_SECOND),
        scoreboard: scoreboardOf(hudItems),
      };
      const keepCounters = ({ items }: GameEventOf<"hud">) => {
        runRef.current = { ...runRef.current, hudItems: items };
      };
      const reportToast = ({ tone }: GameEventOf<"toast">) => report(TOAST_ACTIONS[tone]);
      const reportWin = ({ stars }: GameEventOf<"win">) => report("level_win", { stars, ...result });
      const reportLoss = ({ reason }: GameEventOf<"lose">) => report("level_lose", { reason, ...result });
      match(gameEvent)
        .with({ type: "hud" }, keepCounters)
        .with({ type: "toast" }, reportToast)
        .with({ type: "win" }, reportWin)
        .with({ type: "lose" }, reportLoss)
        .exhaustive();
    },
    [report]
  );

  /** A new level starts counting its attempts afresh. */
  const reportLevelChosen = (nextIndex: number) => {
    runRef.current = FIRST_RUN;
    trackActivity("level_choose", { level_number: nextIndex + 1 });
  };
  return { reportStart, reportGameEvent, reportLevelChosen };
}
