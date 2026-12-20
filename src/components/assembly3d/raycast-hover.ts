import type { InteractivePartSpecification, StageSize } from "./types";
import { type SceneLoopOptions } from "./animate-loop";
import { SNAP_HINT_DISTANCE, pickPartHit, projectDragToLocal, shouldCapturePartDrag } from "./drag-math";
import { CANVAS_HINT, dragHintFor, hoverHintFor } from "./stage-hud";
import type { PointerRig } from "./drag-math";

export interface ControllerOptions extends SceneLoopOptions {
  readonly mountElement: HTMLDivElement;
  readonly getSize: () => StageSize;
  readonly onToggleRef: React.RefObject<((stepNumber: number) => void) | undefined>;
  readonly setHudText: (text: string) => void;
  readonly setHoldingLabel: (label: string | null) => void;
  readonly setSnapBanner: (banner: string | null) => void;
}

export interface PointerState {
  hoveredPart: InteractivePartSpecification | null;
  draggedPart: InteractivePartSpecification | null;
  pressedPart: InteractivePartSpecification | null;
  readonly pressedX: number;
  readonly pressedY: number;
  bannerTimer: ReturnType<typeof setTimeout> | undefined;
}

export interface PartHoverContext {
  pointerRig: PointerRig;
  root: ControllerOptions["root"];
  isPartAssembled: (interactivePartSpecification: InteractivePartSpecification) => boolean;
  setHudText: ControllerOptions["setHudText"];
  parts: ControllerOptions["parts"];
  pointerState: PointerState;
  canvas: ControllerOptions["renderer"]["domElement"];
}

export const createPartHover = ({
  pointerRig,
  root,
  isPartAssembled,
  setHudText,
  parts,
  pointerState,
  canvas,
}: PartHoverContext) => {
  const dragPart = (draggedPart: InteractivePartSpecification, event: PointerEvent) => {
    const { group, assembledPosition } = draggedPart;
    const localPosition = projectDragToLocal(pointerRig, event, root);
    if (!localPosition) return;
    group.position.copy(localPosition);
    const isNearSocket = group.position.distanceTo(assembledPosition) < SNAP_HINT_DISTANCE;
    const dragHint = dragHintFor(draggedPart, isPartAssembled(draggedPart), isNearSocket);
    setHudText(dragHint);
  };

  const hoverPart = (event: PointerEvent) => {
    const partHit = pickPartHit(pointerRig, event, parts);
    pointerState.hoveredPart = partHit?.part ?? null;
    if (!partHit) {
      canvas.style.cursor = "default";
      setHudText(CANVAS_HINT);
      return;
    }
    const { part, object } = partHit;
    const isAssembled = isPartAssembled(part);
    canvas.style.cursor = shouldCapturePartDrag(object, isAssembled) ? "grab" : "pointer";
    setHudText(hoverHintFor(part, isAssembled));
  };

  const handlePointerMove = (event: PointerEvent) => {
    const { draggedPart } = pointerState;
    if (draggedPart) dragPart(draggedPart, event);
    else hoverPart(event);
  };

  return { handlePointerMove };
};
