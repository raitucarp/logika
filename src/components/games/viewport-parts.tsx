import React from "react";
import { IN_TAB_ORDER } from "@/components/ui/attributes";
import gamesCopy from "@/data/copy/games.json";
import type { GameDefinition } from "@/data/games/types";
import type { GameEvent } from "./engine/types";
import { viewport as viewportStyles } from "./IsometricGameShell.styles";

const { canvasLabel } = gamesCopy;

/** Keys that confirm a move: holding them down must not confirm again and again. */
const CONFIRM_KEYS: readonly string[] = [" ", "Enter"];

/** The canvas reads the keyboard itself, so screen readers hand every key to it. */
export const CANVAS_HOST = { tabIndex: IN_TAB_ORDER, role: "application", "aria-label": canvasLabel } as const;

export interface GameViewportProps {
  readonly game: GameDefinition;
  readonly levelIndex: number;
  /** Bump to restart the current level. */
  readonly runId: number;
  /** Only an active viewport plays (briefings/results pause play). */
  readonly isActive: boolean;
  readonly onEvent: (event: GameEvent) => void;
  readonly children?: React.ReactNode;
}

interface ViewportNoticeProps {
  readonly text: string;
}

export const ViewportNotice = ({ text }: ViewportNoticeProps) => <div className={viewportStyles.notice()}>{text}</div>;

export type KeyReader = (key: string) => boolean | void;

/** Whether the game used a key: held confirm keys count as used, so they neither repeat a move nor scroll the page. */
export function isKeyUsed({ key, repeat: isRepeated }: React.KeyboardEvent, readKey: KeyReader) {
  const isHeldConfirm = isRepeated && CONFIRM_KEYS.includes(key);
  return isHeldConfirm || Boolean(readKey(key));
}
