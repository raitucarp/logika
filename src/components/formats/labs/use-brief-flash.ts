import { useState } from "react";

/** A notice that shows when flashed and hides itself after `milliseconds`. */
export function useBriefFlash(milliseconds: number) {
  const [isFlashing, setIsFlashing] = useState(false);
  const flash = () => {
    setIsFlashing(true);
    const updateTimeout = () => setIsFlashing(false);
    setTimeout(updateTimeout, milliseconds);
  };
  return { isFlashing, flash };
}
