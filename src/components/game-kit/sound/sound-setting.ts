import { useSyncExternalStore } from "react";

/** Whether the games may make their wooden sounds; on unless the player turned them off. */
const STORAGE_KEY = "logika-game-sound-v1";
const OFF = "off";

type Listener = () => void;
const listeners = new Set<Listener>();

const readSetting = () => typeof window === "undefined" || window.localStorage.getItem(STORAGE_KEY) !== OFF;
const readOnServer = () => true;

const subscribe = (listener: Listener) => {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  const leave = () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
  return leave;
};

const tell = (listener: Listener) => listener();

/** The player's choice about game sounds, kept between visits, and a switch for it. */
export function useGameSound(): readonly [boolean, () => void] {
  const isOn = useSyncExternalStore(subscribe, readSetting, readOnServer);
  const toggle = () => {
    if (isOn) window.localStorage.setItem(STORAGE_KEY, OFF);
    else window.localStorage.removeItem(STORAGE_KEY);
    listeners.forEach(tell);
  };
  return [isOn, toggle] as const;
}
