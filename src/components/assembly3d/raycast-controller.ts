import { constant, forEach } from "lodash-es";
import { match } from "ts-pattern";
import type { InteractivePartSpecification } from "./types";
import { startAssemblyLoop } from "./animate-loop";
import {
  attachCanvasResize,
  beginPartDragPlane,
  createPointerRig,
  evaluatePointerRelease,
  pickPartHit,
  shouldCapturePartDrag,
} from "./drag-math";
import { snapBannerFor } from "./stage-hud";
import type { ControllerOptions, PointerState } from "./raycast-hover";
import { createPartHover } from "./raycast-hover";

type ReleaseAction = "click-toggle" | "assemble-snap";

type EventName = "pointermove" | "pointerdown" | "pointerup" | "pointercancel";

const SNAP_BANNER_MILLISECONDS = 1800;
const POINTER_EVENTS = ["pointermove", "pointerdown", "pointerup", "pointercancel"] as const;

export function attachAssemblyController(options: ControllerOptions) {
  const { mountElement, camera, renderer, controls, root, parts, getSize, checkedRef, onToggleRef } = options;
  const { setHudText, setHoldingLabel, setSnapBanner } = options;
  const { domElement: canvas } = renderer;
  const pointerRig = createPointerRig(canvas, camera);
  const pointerState: PointerState = {
    hoveredPart: null,
    draggedPart: null,
    pressedPart: null,
    pressedX: 0,
    pressedY: 0,
    bannerTimer: undefined,
  };

  const getDragged = () => pointerState.draggedPart;
  const getHovered = () => pointerState.hoveredPart;
  const assemblyLoop = startAssemblyLoop({ ...options, getDragged, getHovered });
  const isPartAssembled = ({ stepNumber }: InteractivePartSpecification) => checkedRef.current.includes(stepNumber);
  const toggleStep = (stepNumber: number) => onToggleRef.current?.(stepNumber);
  const { handlePointerMove } = createPartHover({
    pointerRig,
    root,
    isPartAssembled,
    setHudText,
    parts,
    pointerState,
    canvas,
  });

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
      try {
        canvas.releasePointerCapture(pointerId);
      } catch {
        /* the browser already let go */
      }
    }
    pointerState.draggedPart = null;
    pointerState.pressedPart = null;
    controls.enabled = true;
    setHoldingLabel(null);
  };

  const hideBannerLater = () => {
    clearTimeout(pointerState.bannerTimer);
    const updateTimeout = () => setSnapBanner(null);
    pointerState.bannerTimer = setTimeout(updateTimeout, SNAP_BANNER_MILLISECONDS);
  };

  const handlePointerUp = (event: PointerEvent) => {
    const { draggedPart, pressedPart, pressedX, pressedY } = pointerState;
    const { enabled: wasOrbiting } = controls;
    const hasDraggedPart = draggedPart !== null;
    const releasedPart = draggedPart ?? pressedPart;
    endDrag(event);
    if (!releasedPart) return;
    const { group, assembledPosition, stepNumber } = releasedPart;
    const moveDistance = Math.hypot(event.clientX - pressedX, event.clientY - pressedY);
    const distanceFromAssembled = group.position.distanceTo(assembledPosition);
    const isAssembled = isPartAssembled(releasedPart);
    const pointerRelease = { moveDistance, distanceFromAssembled, isAssembled, hasDraggedPart, wasOrbiting };
    const whenClickToggleOrAssembleSnap = (releaseAction: ReleaseAction) => {
      toggleStep(stepNumber);
      if (isAssembled) return;
      assemblyLoop.triggerBurst(assembledPosition);
      setSnapBanner(snapBannerFor(releasedPart, releaseAction === "click-toggle"));
      hideBannerLater();
    };
    const whenDisassemble = () => toggleStep(stepNumber);
    match(evaluatePointerRelease(pointerRelease))
      .with("click-toggle", "assemble-snap", whenClickToggleOrAssembleSnap)
      .with("disassemble", whenDisassemble)
      .with("none", constant(undefined))
      .exhaustive();
  };

  const pointerHandlers = {
    pointermove: handlePointerMove,
    pointerdown: handlePointerDown,
    pointerup: handlePointerUp,
    pointercancel: endDrag,
  };
  const addEventListenerForAttachAssemblyController = (eventName: EventName) => {
    canvas.addEventListener(eventName, pointerHandlers[eventName]);
  };
  forEach(POINTER_EVENTS, addEventListenerForAttachAssemblyController);
  const resizeObserver = attachCanvasResize({ mountElement, camera, renderer, getSize });

  return () => {
    resizeObserver.disconnect();
    clearTimeout(pointerState.bannerTimer);
    const removeEventListenerForAttachAssemblyController = (eventName: EventName) => {
      canvas.removeEventListener(eventName, pointerHandlers[eventName]);
    };
    forEach(POINTER_EVENTS, removeEventListenerForAttachAssemblyController);
    assemblyLoop.stop();
  };
}
