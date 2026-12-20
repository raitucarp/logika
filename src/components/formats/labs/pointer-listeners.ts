type PointerEventName = "pointerdown" | "pointermove" | "pointerup" | "pointercancel";
type PointerHandlers = Readonly<Record<PointerEventName, (event: PointerEvent) => void>>;

const POINTER_EVENTS: readonly PointerEventName[] = ["pointerdown", "pointermove", "pointerup", "pointercancel"];

/** Listens to a canvas's pointer and returns the function that stops listening. */
export function listenToPointer(element: HTMLElement, handlers: PointerHandlers) {
  const addEventListenerForListenToPointer = (name: PointerEventName) => element.addEventListener(name, handlers[name]);
  POINTER_EVENTS.forEach(addEventListenerForListenToPointer);
  return () => {
    const removeEventListenerForListenToPointer = (name: PointerEventName) =>
      element.removeEventListener(name, handlers[name]);
    return POINTER_EVENTS.forEach(removeEventListenerForListenToPointer);
  };
}
