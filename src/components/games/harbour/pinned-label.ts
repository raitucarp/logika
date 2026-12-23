import type { ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Vector3, type Camera, type Object3D } from "three";
import { layoutOf, type LabelLayout, type LabelWish, type LaidLabel } from "./label-layout";
import type { Box } from "./label-obstacles";

export interface PixelSize {
  readonly width: number;
  readonly height: number;
}

/** Under the board's chips and cards, which sit outside the stage, and over the canvas. */
const LABEL_STYLE = "position:absolute;top:0;left:0;z-index:1;pointer-events:none;will-change:transform;";
/** A thin ink line from the tag down to the thing it names, as long as the tag had to rise. */
const LEADER_STYLE =
  "position:absolute;left:50%;width:2px;margin-left:-1px;background:#5b3a22;opacity:0.6;border-radius:1px;";
/** Less than this many pixels of movement is not worth a style change. */
const STILL_PIXELS = 0.1;
/** A crate seen from the isometric camera is about this much wider, each side of its centre, than it is tall. */
const BODY_WIDTH = 0.85;

/**
 * A page element tied to one point of the scene: lettering stays crisp HTML over the inked picture. Its own React root
 * draws the lettering; the stage's label layout keeps it clear of its neighbours. Taking it down waits for the current
 * render to finish: a label can leave in the middle of the scene's own commit, where a root may not be unmounted.
 */
export class PinnedLabel implements LaidLabel {
  wish: LabelWish | null = null;
  private readonly element: HTMLDivElement;
  private readonly body: HTMLDivElement;
  private readonly leader: HTMLDivElement;
  private readonly root: Root;
  private readonly layout: LabelLayout;
  private readonly point = new Vector3();
  private readonly shown = { left: Number.POSITIVE_INFINITY, top: Number.POSITIVE_INFINITY, leader: -1 };
  private priority = 0;
  private isFixed = false;
  private bodyDepth = 0;
  private readonly foot = new Vector3();

  constructor(host: HTMLElement) {
    this.element = document.createElement("div");
    this.element.style.cssText = LABEL_STYLE;
    this.body = document.createElement("div");
    this.leader = document.createElement("div");
    this.leader.style.cssText = LEADER_STYLE;
    this.element.append(this.leader, this.body);
    host.appendChild(this.element);
    this.root = createRoot(this.body);
    this.layout = layoutOf(host);
    this.layout.add(this);
  }

  draw(content: ReactNode, priority: number, isFixed: boolean, bodyDepth: number): void {
    this.priority = priority;
    this.isFixed = isFixed;
    this.bodyDepth = bodyDepth;
    this.root.render(content);
  }

  /** Notes where the anchor appears on the canvas; the layout places the label after every label has done so. */
  follow(anchor: Object3D, camera: Camera, { width, height }: PixelSize): void {
    camera.updateMatrixWorld();
    anchor.getWorldPosition(this.point);
    this.point.project(camera);
    const x = ((this.point.x + 1) / 2) * width;
    const y = ((1 - this.point.y) / 2) * height;
    const body = this.bodyDepth > 0 ? this.bodyBelow(anchor, camera, x, y, height) : null;
    this.wish = { x, y, priority: this.priority, isFixed: this.isFixed, body };
    this.layout.request();
  }

  /** The box of the thing standing under the anchor, from the point down to its foot; as wide as it is tall. */
  private bodyBelow(anchor: Object3D, camera: Camera, x: number, y: number, height: number): Box {
    anchor.getWorldPosition(this.foot);
    this.foot.setY(this.foot.y - this.bodyDepth).project(camera);
    const bottom = ((1 - this.foot.y) / 2) * height;
    const half = (bottom - y) * BODY_WIDTH;
    return { left: x - half, top: y, right: x + half, bottom };
  }

  measure(): PixelSize {
    return { width: this.body.offsetWidth, height: this.body.offsetHeight };
  }

  /** Hides a label whose point lies under a panel or off the stage, and shows it again once it is clear. */
  show(isShown: boolean): void {
    const visibility = isShown ? "" : "hidden";
    if (this.element.style.visibility !== visibility) this.element.style.visibility = visibility;
  }

  place(left: number, top: number, leader: number, isBelow: boolean): void {
    this.show(true);
    const hasMoved = Math.abs(left - this.shown.left) > STILL_PIXELS || Math.abs(top - this.shown.top) > STILL_PIXELS;
    if (hasMoved) {
      this.shown.left = left;
      this.shown.top = top;
      this.element.style.transform = `translate3d(${left}px,${top}px,0)`;
    }
    if (Math.abs(leader - this.shown.leader) <= STILL_PIXELS) return;
    this.shown.leader = leader;
    this.leader.style.height = `${leader}px`;
    this.leader.style.top = isBelow ? `${-leader}px` : "100%";
  }

  dispose(): void {
    this.wish = null;
    this.layout.remove(this);
    const takeDown = () => {
      this.root.unmount();
      this.element.remove();
    };
    queueMicrotask(takeDown);
  }
}
