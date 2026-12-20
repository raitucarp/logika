import { match } from "ts-pattern";
import assembly3dCopy from "@/data/copy/assembly3d.json";
import type { InteractivePartSpecification } from "./types";
import { constant } from "lodash-es";

const { hud } = assembly3dCopy;

/** What the hint bar says when nothing is under the pointer. */
export const CANVAS_HINT = hud.canvasHint;

/** The hint while a part is in hand: take it out, let it go here, or bring it closer. */
export const dragHintFor = (
  { label }: InteractivePartSpecification,
  isAssembled: boolean,
  isNearSocket: boolean
): string =>
  match({ isAssembled, isNearSocket })
    .with({ isAssembled: true }, constant(`${hud.dragDisassemblePrefix}${label}${hud.dragDisassembleSuffix}`))
    .with({ isNearSocket: true }, constant(`${hud.dragReleasePrefix}${label}${hud.dragReleaseSuffix}`))
    .otherwise(constant(`${hud.dragTowardPrefix}${label}${hud.dragTowardSuffix}`));

export const hoverHintFor = ({ label }: InteractivePartSpecification, isAssembled: boolean): string =>
  isAssembled
    ? `${hud.hoverAssembledPrefix}${label}${hud.hoverAssembledSuffix}`
    : `${hud.hoverPendingPrefix}${label}${hud.hoverPendingSuffix}`;

export const snapBannerFor = ({ label }: InteractivePartSpecification, wasClicked: boolean): string => {
  const snapSuffix = wasClicked ? hud.snapClickSuffix : hud.snapLockSuffix;
  return `${hud.snapPrefix}${label}${snapSuffix}`;
};
