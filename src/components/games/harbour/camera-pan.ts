import { useEffect, useSyncExternalStore } from "react";
import { useThree, type RootState } from "@react-three/fiber";
import type { SlideRange } from "./harbour-view";

type Listener = () => void;

/** A drag shorter than this many pixels is still a tap: it chooses, it does not pan. */
const DRAG_START = 8;
/** Lets the page still scroll up and down under a finger, while sideways drags pan the harbour. */
const SIDEWAYS_ONLY = "pan-y";
/** Heard before the scene's own click handling on the same element. */
const CAPTURE = { capture: true } as const;

/**
 * How far the reader has slid the harbour sideways on a narrow board, in metres along the screen's right. One per
 * stage, so the camera, its shake and the labels all read the same slide.
 */
class CameraPan {
  private offset = 0;
  private readonly listeners = new Set<Listener>();

  readonly read = () => this.offset;

  readonly subscribe = (listener: Listener) => {
    this.listeners.add(listener);
    const leave = () => this.listeners.delete(listener);
    return leave;
  };

  slideTo(offset: number): void {
    if (offset === this.offset) return;
    this.offset = offset;
    const tell = (listener: Listener) => listener();
    this.listeners.forEach(tell);
  }

  /** Lets the element take sideways drags while the page keeps its own up-and-down scrolling. */
  static takeSidewaysDrags(element: HTMLElement): () => void {
    const before = element.style.touchAction;
    element.style.touchAction = SIDEWAYS_ONLY;
    const restore = () => {
      element.style.touchAction = before;
    };
    return restore;
  }
}

const pans = new WeakMap<HTMLElement, CameraPan>();

const panOf = (element: HTMLElement): CameraPan => {
  const known = pans.get(element);
  if (known) return known;
  const made = new CameraPan();
  pans.set(element, made);
  return made;
};

const elementOf = ({ gl: renderer }: RootState) => renderer.domElement;

/** The current sideways slide of this stage's harbour, in metres. */
export function useCameraPan(): number {
  const pan = panOf(useThree(elementOf));
  return useSyncExternalStore(pan.subscribe, pan.read, pan.read);
}

interface DragRange {
  /** Pixels per metre, to turn a finger's travel into metres. */
  readonly zoom: number;
  readonly slide: SlideRange;
}

const clamp = (value: number, { lowest, highest }: SlideRange) => Math.min(highest, Math.max(lowest, value));

/** Lets a sideways drag on the board slide the harbour, within its reach; taps still go through to the scene. */
export function useSidewaysDrag({ zoom, slide: { lowest, highest } }: DragRange): void {
  const element = useThree(elementOf);
  const listen = () => {
    const pan = panOf(element);
    const range = { lowest, highest };
    pan.slideTo(clamp(pan.read(), range));
    if (highest <= lowest) return undefined;
    const restoreTouch = CameraPan.takeSidewaysDrags(element);
    const grip = { startX: 0, startOffset: 0, isHeld: false, isDragging: false, wasDragged: false };
    const press = ({ clientX }: PointerEvent) => {
      Object.assign(grip, { startX: clientX, startOffset: pan.read(), isHeld: true, isDragging: false });
    };
    const move = ({ clientX }: PointerEvent) => {
      const travel = clientX - grip.startX;
      if (!grip.isHeld || (!grip.isDragging && Math.abs(travel) < DRAG_START)) return;
      Object.assign(grip, { isDragging: true });
      pan.slideTo(clamp(grip.startOffset - travel / zoom, range));
    };
    const release = () => Object.assign(grip, { isHeld: false, wasDragged: grip.isDragging });
    /** The click that ends a drag must not choose or let go of a crate. */
    const swallowClick = (event: MouseEvent) => {
      if (!grip.wasDragged) return;
      Object.assign(grip, { wasDragged: false });
      event.stopImmediatePropagation();
    };
    element.addEventListener("pointerdown", press);
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerup", release);
    element.addEventListener("pointercancel", release);
    element.addEventListener("click", swallowClick, CAPTURE);
    const stop = () => {
      restoreTouch();
      element.removeEventListener("pointerdown", press);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerup", release);
      element.removeEventListener("pointercancel", release);
      element.removeEventListener("click", swallowClick, CAPTURE);
    };
    return stop;
  };
  useEffect(listen, [element, zoom, lowest, highest]);
}
