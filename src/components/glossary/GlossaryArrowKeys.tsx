"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { constant, includes } from "lodash-es";
import { match } from "ts-pattern";

const KEY_DOWN = "keydown";
const ARROW_LEFT = "ArrowLeft";
const ARROW_RIGHT = "ArrowRight";
/** Typing in these never turns the card. */
const TYPING_TAGS = ["INPUT", "TEXTAREA", "SELECT"];

interface GlossaryArrowKeysProps {
  readonly previousPath?: string;
  readonly nextPath?: string;
}

const isTypingIn = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || includes(TYPING_TAGS, target.tagName));

/** The left and right arrow keys turn to the previous and next card, unless the reader is typing or holds a modifier. */
export function GlossaryArrowKeys({ previousPath, nextPath }: GlossaryArrowKeysProps) {
  const router = useRouter();
  useEffect(listenToArrows, [previousPath, nextPath, router]);

  function listenToArrows() {
    const noPath = constant(undefined);
    const turnCard = (keyEvent: KeyboardEvent) => {
      const { key, altKey, ctrlKey: controlKey, metaKey, shiftKey, target, defaultPrevented } = keyEvent;
      const isModified = altKey || controlKey || metaKey || shiftKey;
      if (defaultPrevented || isModified || isTypingIn(target)) return;
      const path = match(key)
        .with(ARROW_LEFT, constant(previousPath))
        .with(ARROW_RIGHT, constant(nextPath))
        .otherwise(noPath);
      if (!path) return;
      keyEvent.preventDefault();
      router.push(path);
    };
    window.addEventListener(KEY_DOWN, turnCard);
    const stopListening = () => window.removeEventListener(KEY_DOWN, turnCard);
    return stopListening;
  }

  return null;
}
