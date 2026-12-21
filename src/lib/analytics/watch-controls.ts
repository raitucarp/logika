/** Reports what a visitor presses, changes and turns on the open page, under that page's own family of events. */
import { forEach, toPairs } from "lodash-es";
import type { TrackActivity } from "./activity";
import { describeChange, describePress, isScene, pressedControlOf } from "./controls";
import { trackEvent } from "./track";

const MAIN = "main";
const MENU_CATEGORY = "menu";
const LISTEN_EARLY = { capture: true, passive: true };
/** A pointer that travels further than this turned the 3D scene rather than pressing something in it. */
const DRAG_PIXELS = 8;

type ListenerEntry = [eventName: string, handler: (event: Event) => void];

const startListening = ([eventName, handler]: ListenerEntry) =>
  document.addEventListener(eventName, handler, LISTEN_EARLY);
const stopListening = ([eventName, handler]: ListenerEntry) =>
  document.removeEventListener(eventName, handler, LISTEN_EARLY);

const isInMain = (element: Element) => element.closest(MAIN) !== null;

/** The header, the drawers and the footer lie outside <main> and are the same on every page. */
const reportMenuPress = (control: Element) =>
  trackEvent("menu_click", {
    event_category: MENU_CATEGORY,
    ...describePress(control),
  });

export function watchControls(track: TrackActivity) {
  const interactions = { current: 0 };
  const pressedAt = { current: { x: 0, y: 0 } };
  const trackInteraction: TrackActivity = (action, params) => {
    interactions.current += 1;
    track(action, params);
  };

  const handleClick = ({ target }: Event) => {
    const control = pressedControlOf(target);
    if (!control || isScene(target)) return;
    if (!isInMain(control)) return reportMenuPress(control);
    trackInteraction("click", describePress(control));
  };
  const handleChange = ({ target }: Event) => {
    const change = describeChange(target);
    if (change) trackInteraction("change", change);
  };
  const handlePointerDown = (event: Event) => {
    if (event instanceof PointerEvent) pressedAt.current = { x: event.clientX, y: event.clientY };
  };
  const handlePointerUp = (event: Event) => {
    if (!(event instanceof PointerEvent) || !isScene(event.target)) return;
    const travelled = Math.hypot(event.clientX - pressedAt.current.x, event.clientY - pressedAt.current.y);
    trackInteraction(travelled > DRAG_PIXELS ? "3d_drag" : "3d_click");
  };

  const listeners = toPairs({
    click: handleClick,
    change: handleChange,
    pointerdown: handlePointerDown,
    pointerup: handlePointerUp,
  });
  forEach(listeners, startListening);
  const stop = () => forEach(listeners, stopListening);
  const interactionCount = () => interactions.current;
  return { stop, interactionCount };
}
