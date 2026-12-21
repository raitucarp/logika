import { useSyncExternalStore } from "react";
import { some } from "lodash-es";

type Layout = "ringkas" | "standar" | "penuh" | "rapat";

export const TOPIC_LAYOUTS = ["ringkas", "standar", "penuh", "rapat"] as const;
export type TopicLayout = (typeof TOPIC_LAYOUTS)[number];

const STORAGE_KEY = "logika:topic-layout";
const CHANGED_EVENT = "logika:topic-layout-changed";
const DEFAULT_LAYOUT: TopicLayout = "penuh";
const isLayout = (value: string | null): value is TopicLayout => {
  const isLayoutOfValue = (layout: Layout) => layout === value;
  return some(TOPIC_LAYOUTS, isLayoutOfValue);
};

const subscribe = (notify: VoidFunction) => {
  window.addEventListener("storage", notify);
  window.addEventListener(CHANGED_EVENT, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(CHANGED_EVENT, notify);
  };
};
const readSavedLayout = (): TopicLayout => {
  const savedLayout = window.localStorage.getItem(STORAGE_KEY);
  return isLayout(savedLayout) ? savedLayout : DEFAULT_LAYOUT;
};
const readServerLayout = (): TopicLayout => DEFAULT_LAYOUT;

/** The reader's chosen card width on laptops, kept on this device between visits. */
export const useTopicLayout = () => {
  const layout = useSyncExternalStore(subscribe, readSavedLayout, readServerLayout);
  const choose = (nextLayout: TopicLayout) => {
    window.localStorage.setItem(STORAGE_KEY, nextLayout);
    window.dispatchEvent(new Event(CHANGED_EVENT));
  };
  return [layout, choose] as const;
};
