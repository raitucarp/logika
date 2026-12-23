import { replace } from "lodash-es";
import type { GameEvent } from "../engine/types";

/** A finger taps; only a mouse clicks. */
const CLICK_WORD = /\b([Kk])lik\b/g;
const COARSE_POINTER = "(pointer: coarse)";

const tapWordFor = (_word: string, initial: string) => (initial === "K" ? "Ketuk" : "ketuk");

/** Whether the player is on a touch screen, where "klik" should read "ketuk". */
const isTouchScreen = () => typeof window !== "undefined" && window.matchMedia(COARSE_POINTER).matches;

/** A game's message worded for the player's hand: "Klik" becomes "Ketuk" on a touch screen. */
export const touchWorded = (event: GameEvent): GameEvent =>
  event.type === "toast" && isTouchScreen() ? { ...event, text: replace(event.text, CLICK_WORD, tapWordFor) } : event;
