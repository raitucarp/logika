import { forEach } from "lodash-es";
import { match } from "ts-pattern";
import type { InteractivePartSpec, StageSize } from "./types";
import { startAssemblyLoop, type SceneLoopOptions } from "./animate-loop";
import {
  SNAP_HINT_DIST, attachCanvasResize, beginPartDragPlane, createPointerRig, evaluatePointerRelease,
  pickPartHit, projectDragToLocal, shouldCapturePartDrag,
} from "./drag-math";
import { CANVAS_HINT, dragHintFor, hoverHintFor, snapBannerFor } from "./stage-hud";

interface ControllerOptions extends SceneLoopOptions {
  readonly mountElement: HTMLDivElement;
  readonly getSize: () => StageSize;
  readonly onToggleRef: React.RefObject<((stepNumber: number) => void) | undefined>;
  readonly setHudText: (text: string) => void;
  readonly setHoldingLabel: (label: string | null) => void;
  readonly setSnapBanner: (banner: string | null) => void;
}

interface PointerState {
  hoveredPart: InteractivePartSpec | null;
  draggedPart: InteractivePartSpec | null;
  pressedPart: InteractivePartSpec | null;
  readonly pressedX: number;
  readonly pressedY: number;
  bannerTimer: ReturnType<typeof setTimeout> | undefined;
}

const SNAP_BANNER_MS = 1800;
const POINTER_EVENTS = ["pointermove", "pointerdown", "pointerup", "pointercancel"] as const;

export function attachAssemblyController(options: ControllerOptions) {
  const { mountElement, camera, renderer, controls, root, parts, getSize, checkedRef, onToggleRef } = options;
  const { setHudText, setHoldingLabel, setSnapBanner } = options;
  const { domElement: canvas } = renderer;
  const pointerRig = createPointerRig(canvas, camera);
  const pointerState: PointerState = {
    hoveredPart: null, draggedPart: null, pressedPart: null, pressedX: 0, pressedY: 0, bannerTimer: undefined,
  };

  const getDragged = () => pointerState.draggedPart;
  const getHovered = () => pointerState.hoveredPart;
  const assemblyLoop = startAssemblyLoop({ ...options, getDragged, getHovered });
  const isPartAssembled = ({ stepNumber }: InteractivePartSpec) => checkedRef.current.includes(stepNumber);
  const toggleStep = (stepNumber: number) => onToggleRef.current?.(stepNumber);

  const dragPart = (draggedPart: InteractivePartSpec, event: PointerEvent) => {
    const { group, assembledPos } = draggedPart;
    const localPosition = projectDragToLocal(pointerRig, event, root);
    if (!localPosition) return;
    group.position.copy(localPosition);
    const isNearSocket = group.position.distanceTo(assembledPos) < SNAP_HINT_DIST;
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

  const handlePointerDown = (event: PointerEvent) => {
    const { clientX: pressedX, clientY: pressedY, pointerId } = event;
    const partHit = pickPartHit(pointerRig, event, parts);
    const pressedPart = partHit?.part ?? null;
    Object.assign(pointerState, { pressedX, pressedY, pressedPart });
    if (!partHit) return;
    const { part, object } = partHit;
    if (!shouldCapturePartDrag(object, isPartAssembled(part))) return;
    pointerState.draggedPart = part;
    controls.enabled = false;
    canvas.style.cursor = "grabbing";
    canvas.setPointerCapture(pointerId);
    setHoldingLabel(part.label);
    beginPartDragPlane(pointerRig, event, part.group);
  };

  const endDrag = ({ pointerId }: PointerEvent) => {
    if (pointerState.draggedPart) {
      canvas.style.cursor = "grab";
      try { canvas.releasePointerCapture(pointerId); } catch { /* the browser already let go */ }
    }
    pointerState.draggedPart = null;
    pointerState.pressedPart = null;
    controls.enabled = true;
    setHoldingLabel(null);
  };

  const hideBannerLater = () => {
    clearTimeout(pointerState.bannerTimer);
    pointerState.bannerTimer = setTimeout(() => setSnapBanner(null), SNAP_BANNER_MS);
  };

  const handlePointerUp = (event: PointerEvent) => {
    const { draggedPart, pressedPart, pressedX, pressedY } = pointerState;
    const { enabled: wasOrbiting } = controls;
    const hasDraggedPart = draggedPart !== null;
    const releasedPart = draggedPart ?? pressedPart;
    endDrag(event);
    if (!releasedPart) return;
    const { group, assembledPos, stepNumber } = releasedPart;
    const moveDistance = Math.hypot(event.clientX - pressedX, event.clientY - pressedY);
    const distanceFromAssembled = group.position.distanceTo(assembledPos);
    const isAssembled = isPartAssembled(releasedPart);
    const pointerRelease = { moveDistance, distanceFromAssembled, isAssembled, hasDraggedPart, wasOrbiting };
    match(evaluatePointerRelease(pointerRelease))
      .with("click-toggle", "assemble-snap", (releaseAction) => {
        toggleStep(stepNumber);
        if (isAssembled) return;
        assemblyLoop.triggerBurst(assembledPos);
        setSnapBanner(snapBannerFor(releasedPart, releaseAction === "click-toggle"));
        hideBannerLater();
      })
      .with("disassemble", () => toggleStep(stepNumber))
      .with("none", () => undefined)
      .exhaustive();
  };

  const pointerHandlers = {
    pointermove: handlePointerMove, pointerdown: handlePointerDown, pointerup: handlePointerUp, pointercancel: endDrag,
  };
  forEach(POINTER_EVENTS, (eventName) => { canvas.addEventListener(eventName, pointerHandlers[eventName]); });
  const resizeObserver = attachCanvasResize({ mountElement, camera, renderer, getSize });

  return () => {
    resizeObserver.disconnect();
    clearTimeout(pointerState.bannerTimer);
    forEach(POINTER_EVENTS, (eventName) => { canvas.removeEventListener(eventName, pointerHandlers[eventName]); });
    assemblyLoop.stop();
  };
}
