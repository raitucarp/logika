import { clamp } from "lodash-es";
import type { GameEvent, ToastTone } from "../engine";

/**
 * Keeps teaching toasts on screen long enough to read. The shell hides a
 * toast after about two seconds, so a long one is sent again until its
 * reading time (about 14 characters a second) has passed. `say` replaces
 * what is shown; `later` waits until the current toast has been read.
 */

const SHELL_SECONDS = 2;
const holdFor = (text: string) => clamp(text.length / 14, 2.2, 9);

interface Toast {
  readonly text: string;
  readonly tone: ToastTone;
}

interface ToasterNow {
  toast: Toast | null;
  left: number;
  next: number;
  queue: Toast[];
}

type EmitFunction = (gameEvent: GameEvent) => void;

export function createToaster(emit: EmitFunction) {
  const now: ToasterNow = { toast: null, left: 0, next: 0, queue: [] };

  const show = (toast: Toast) => {
    emit({ type: "toast", text: toast.text, tone: toast.tone });
    Object.assign(now, { toast, left: holdFor(toast.text), next: SHELL_SECONDS });
  };

  const say = (text: string, tone: ToastTone) => {
    now.queue = [];
    show({ text, tone });
  };

  const later = (text: string, tone: ToastTone) => {
    if (now.left <= 0) return show({ text, tone });
    now.queue = [...now.queue, { text, tone }];
  };

  const tick = (deltaSeconds: number) => {
    if (now.left <= 0) return;
    now.left -= deltaSeconds;
    now.next -= deltaSeconds;
    const [head, ...rest] = now.queue;
    if (now.left <= 0 && head) {
      now.queue = rest;
      return show(head);
    }
    if (now.next <= 0 && now.left > 0.4 && now.toast) {
      emit({ type: "toast", text: now.toast.text, tone: now.toast.tone });
      now.next = SHELL_SECONDS;
    }
  };

  /** Seconds until everything said so far has been read. */
  const busyFor = () => Math.max(0, now.left) + now.queue.length * 3;

  return { say, later, tick, busyFor };
}

export type Toaster = ReturnType<typeof createToaster>;
