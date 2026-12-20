import { useEffect, type RefObject } from "react";

/** Closes a menu or popover on a press outside it or on Escape, while it is open. */
export function useDismissOnOutside(rootRef: RefObject<HTMLDivElement | null>, isOpen: boolean, close: VoidFunction) {
  const listenForDismiss = () => {
    if (!isOpen) return;
    const handlePointerDown = ({ target }: PointerEvent) => {
      const { current: root } = rootRef;
      const isOutside = root !== null && target instanceof Node && !root.contains(target);
      if (isOutside) close();
    };
    const handleKeyDown = ({ key }: KeyboardEvent) => {
      if (key === "Escape") close();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  };
  useEffect(listenForDismiss, [rootRef, isOpen, close]);
}
