import { useSyncExternalStore } from "react";

export const TOPIC_LAYOUTS = ["ringkas", "standar", "penuh", "rapat"] as const;
export type TopicLayout = (typeof TOPIC_LAYOUTS)[number];

const KEY = "logika:topic-layout";
const CHANGED = "logika:topic-layout-changed";
const isLayout = (v: string | null): v is TopicLayout => TOPIC_LAYOUTS.includes(v as TopicLayout);

const subscribe = (notify: () => void) => {
  window.addEventListener("storage", notify);
  window.addEventListener(CHANGED, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(CHANGED, notify);
  };
};
const read = (): TopicLayout => {
  const saved = window.localStorage.getItem(KEY);
  return isLayout(saved) ? saved : "standar";
};

/** The reader's chosen card width on laptops, kept on this device between visits. */
export const useTopicLayout = () => {
  const layout = useSyncExternalStore(subscribe, read, () => "standar" as TopicLayout);
  const choose = (next: TopicLayout) => {
    window.localStorage.setItem(KEY, next);
    window.dispatchEvent(new Event(CHANGED));
  };
  return [layout, choose] as const;
};
