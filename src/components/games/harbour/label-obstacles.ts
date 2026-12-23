import { filter, map } from "lodash-es";

/** A label's or a panel's rectangle, in the stage's pixels. */
export interface Box {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

/** Panels and chips over the board that labels keep clear of. */
const OBSTACLE_SELECTOR = "[data-label-obstacle]";

/** The panels laid over this stage, in the stage's own pixels; those elsewhere on the page are left out. */
export const obstaclesOf = (host: HTMLElement): readonly Box[] => {
  const origin = host.getBoundingClientRect();
  const stage: Box = { left: 0, top: 0, right: origin.width, bottom: origin.height };
  const boxOf = (element: Element): Box => {
    const { left, top, right, bottom } = element.getBoundingClientRect();
    return { left: left - origin.left, top: top - origin.top, right: right - origin.left, bottom: bottom - origin.top };
  };
  return filter(map([...document.querySelectorAll(OBSTACLE_SELECTOR)], boxOf), overlaps(stage));
};

export const overlaps = (box: Box) => (other: Box) =>
  box.left < other.right && box.right > other.left && box.top < other.bottom && box.bottom > other.top;
