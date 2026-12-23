import { useEffect, useRef } from "react";
import { filter, forEach } from "lodash-es";
import { WoodSound } from "@/components/game-kit/sound/wood-sound";
import type { HarbourState, Mark, MarkKind } from "./play/harbour-types";

/** Pitches in hertz, low to high, of the planks the harbour knocks on. */
const PITCH = { thud: 140, low: 262, middle: 330, high: 392, top: 523 } as const;
const CHOOSE = { pitch: 600, strength: 0.35 } as const;
const STEP = 0.09;

/** What each mark sounds like: a rising pair for a right door, a dull thud for a wrong one, water for the sea. */
const SOUND_OF: Record<MarkKind, () => void> = {
  gain: () => {
    WoodSound.knock(PITCH.high, 0.8);
    WoodSound.knock(PITCH.top, 0.9, STEP);
  },
  miss: () => {
    WoodSound.knock(PITCH.thud, 1);
    WoodSound.burst({ band: 220, sharpness: 1.2, seconds: 0.09, loudness: 0.9 });
  },
  return: () => WoodSound.knock(PITCH.middle, 0.6),
  splash: () => WoodSound.burst({ band: 900, sharpness: 0.7, seconds: 0.35, loudness: 1 }),
  join: () => {
    WoodSound.knock(PITCH.low, 0.7);
    WoodSound.knock(PITCH.middle, 0.7, STEP);
    WoodSound.knock(PITCH.high, 0.8, STEP * 2);
  },
};

const playMark = ({ kind }: Mark) => SOUND_OF[kind]();

/**
 * Knocks on wood as the play goes: a light tap when a crate is chosen, and a sound for every new mark. Only sounds
 * that follow the player's own moves, and none while the player has turned sound off.
 */
export function useHarbourSounds({ marks, nextMarkId, selected }: HarbourState, isOn: boolean): void {
  const heard = useRef(nextMarkId);
  const chosen = useRef(selected);
  const listen = () => {
    const isFresh = ({ id }: Mark) => id >= heard.current;
    const fresh = filter(marks, isFresh);
    const isNewChoice = selected !== null && selected !== chosen.current;
    heard.current = nextMarkId;
    chosen.current = selected;
    if (!isOn) return;
    if (isNewChoice) WoodSound.knock(CHOOSE.pitch, CHOOSE.strength);
    forEach(fresh, playMark);
  };
  useEffect(listen, [marks, nextMarkId, selected, isOn]);
}
