import { compact, filter, find, map, reduce, some, sortBy } from "lodash-es";
import { obstaclesOf, overlaps, type Box } from "./label-obstacles";
import { LAST_SPOT, SPOTS, type Spot } from "./label-spots";

/** Where a label wants to stand: the screen point it points at, and how much it matters when labels crowd. */
export interface LabelWish {
  readonly x: number;
  readonly y: number;
  readonly priority: number;
  /** Stays on its point: a sign on its board, a chip on its crate. Others make room for it. */
  readonly isFixed: boolean;
  /** Where the thing it names shows on the stage, if it stands under its point; other labels keep off it. */
  readonly body: Box | null;
}

interface PixelBox {
  readonly width: number;
  readonly height: number;
}

/** What the layout asks of a label: its size, and a way to put it somewhere. */
export interface LaidLabel {
  wish: LabelWish | null;
  measure(): PixelBox;
  place(left: number, top: number, leader: number, isBelow: boolean): void;
  show(isShown: boolean): void;
}

/** Room between two labels, and between a label and the point it marks. */
const GAP = 4;
const TAIL = 8;
const EDGE = 6;
/** How far a label set beside its point keeps from it. */
const SIDE_GAP = 10;
const boxOfBody = (label: LaidLabel) => label.wish?.body ?? null;

const padded = (left: number, top: number, { width, height }: PixelBox): Box => ({
  left: left - GAP,
  top: top - GAP,
  right: left + width + GAP,
  bottom: top + height + GAP,
});

/**
 * Lays out every label of one stage together, once a frame. Fixed labels (signs on their boards, chips on their
 * crates) sit on their points; the others, most important and nearest first, take the closest clear spot above,
 * beside or, last, below their point, keeping off panels and off the crates under other labels.
 */
export class LabelLayout {
  private readonly labels = new Set<LaidLabel>();
  private isPending = false;

  constructor(private readonly host: HTMLElement) {}

  add(label: LaidLabel): void {
    this.labels.add(label);
  }

  remove(label: LaidLabel): void {
    this.labels.delete(label);
    this.request();
  }

  /** Asks for a layout after every label of this frame has said where it wants to be. */
  request(): void {
    if (this.isPending) return;
    this.isPending = true;
    const layOut = () => {
      this.isPending = false;
      this.layOut();
    };
    queueMicrotask(layOut);
  }

  private layOut(): void {
    const { clientWidth: width, clientHeight: height } = this.host;
    const hasWish = (label: LaidLabel) => label.wish !== null;
    const rankOf = (label: LaidLabel) =>
      -Number(label.wish?.isFixed) * 10_000_000 - (label.wish?.priority ?? 0) * 100_000 - (label.wish?.y ?? 0);
    const obstacles = obstaclesOf(this.host);
    const bodies = compact(map([...this.labels], boxOfBody));
    const ordered = sortBy(filter([...this.labels], hasWish), rankOf);
    const placeLabel = (taken: readonly Box[], label: LaidLabel): readonly Box[] => {
      const { x, y, isFixed } = label.wish ?? { x: 0, y: 0, isFixed: false };
      const size = label.measure();
      if (isFixed) {
        const fixedLeft = x - size.width / 2;
        const fixedTop = y - size.height / 2;
        const fixedBox = padded(fixedLeft, fixedTop, size);
        const isCovered = some(obstacles, overlaps(fixedBox));
        const isOffStage = fixedBox.left < 0 || fixedBox.top < 0 || fixedBox.right > width || fixedBox.bottom > height;
        if (isCovered || isOffStage) {
          label.show(false);
          return taken;
        }
        label.place(fixedLeft, fixedTop, 0, false);
        return [...taken, fixedBox];
      }
      const leftOf = ({ side }: Spot) => {
        const wanted = x - size.width / 2 + side * (size.width / 2 + SIDE_GAP);
        return Math.min(Math.max(wanted, EDGE), Math.max(EDGE, width - size.width - EDGE));
      };
      const topOf = ({ lift, isBelow, side }: Spot) =>
        isBelow
          ? y + TAIL + lift
          : y - Math.abs(side) * (size.height / 2) - (1 - Math.abs(side)) * (TAIL + size.height) - lift;
      const fits = (spot: Spot) => {
        const box = padded(leftOf(spot), topOf(spot), size);
        return box.top >= 0 && box.bottom <= height && !some(taken, overlaps(box));
      };
      const spot = find(SPOTS, fits) ?? LAST_SPOT;
      const left = leftOf(spot);
      const top = topOf(spot);
      const leader = spot.side === 0 ? TAIL + spot.lift : 0;
      label.place(left, top, leader, spot.isBelow);
      return [...taken, padded(left, top, size)];
    };
    reduce(ordered, placeLabel, [...obstacles, ...bodies]);
  }
}

const layouts = new WeakMap<HTMLElement, LabelLayout>();

/** The one layout shared by every label on a stage. */
export function layoutOf(host: HTMLElement): LabelLayout {
  const known = layouts.get(host);
  if (known) return known;
  const made = new LabelLayout(host);
  layouts.set(host, made);
  return made;
}
