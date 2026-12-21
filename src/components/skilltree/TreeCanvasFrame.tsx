import React from "react";
import { IN_TAB_ORDER, IS_HIDDEN_FROM_READERS, STATUS_ROLE } from "@/components/ui/attributes";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { TREE_WORLD } from "./geometry";
import { treeCanvas as treeCanvasStyles } from "./TreeCanvas.styles";

const { tree } = skilltreeCopy;
/** The tree is always drawn at night: a dark scope in the reader's own palette. */
const NIGHT_MODE = "dark";
const WORLD_STYLE = { width: TREE_WORLD.width, height: TREE_WORLD.height };

type ElementRef = React.RefObject<HTMLDivElement | null>;
type CanvasFrameProps = React.PropsWithChildren<{ readonly frameRef: ElementRef; readonly palette: string }>;

/** The focusable night-sky frame the camera looks through. */
const CanvasFrame = ({ frameRef, palette, children }: CanvasFrameProps) => (
  <div
    ref={frameRef}
    tabIndex={IN_TAB_ORDER}
    aria-label={tree.frameAria}
    data-mode={NIGHT_MODE}
    data-palette={palette}
    className={treeCanvasStyles.frame()}
  >
    <div className={treeCanvasStyles.backdrop()} aria-hidden={IS_HIDDEN_FROM_READERS} />
    {children}
  </div>
);

interface StageLayerProps extends React.PropsWithChildren {
  readonly stageRef: ElementRef;
  readonly isReady: boolean;
  readonly isMoving: boolean;
}

/** The scene, the edges and the medals: the layer the camera moves as one. */
const StageLayer = ({ stageRef, isReady, isMoving, children }: StageLayerProps) => (
  <div ref={stageRef} className={treeCanvasStyles.world({ ready: isReady, moving: isMoving })} style={WORLD_STYLE}>
    {children}
  </div>
);

const CanvasVignette = () => <div className={treeCanvasStyles.vignette()} aria-hidden={IS_HIDDEN_FROM_READERS} />;

interface WheelHintProps {
  readonly isShown: boolean;
}

/** "Hold Ctrl to zoom": shown when the wheel is turned over the tree without it. */
const WheelHint = ({ isShown }: WheelHintProps) => {
  const hintText = isShown ? tree.wheelHint : "";
  return (
    <div className={treeCanvasStyles.hint({ shown: isShown })} role={STATUS_ROLE}>
      {hintText}
    </div>
  );
};

interface CanvasShellProps extends React.PropsWithChildren {
  readonly frameRef: ElementRef;
  readonly stageRef: ElementRef;
  readonly palette: string;
  readonly isReady: boolean;
  readonly isMoving: boolean;
  readonly isHintShown: boolean;
  /** What the camera moves: the scene, the edges, the hub and the medals. */
  readonly stage: React.ReactNode;
}

/** The tree's frame: the moving stage, the vignette over it, the panels (children) and the zoom hint. */
export const CanvasShell = ({
  frameRef,
  stageRef,
  palette,
  isReady,
  isMoving,
  isHintShown,
  stage,
  children,
}: CanvasShellProps) => (
  <CanvasFrame frameRef={frameRef} palette={palette}>
    <StageLayer stageRef={stageRef} isReady={isReady} isMoving={isMoving}>
      {stage}
    </StageLayer>
    <CanvasVignette />
    {children}
    <WheelHint isShown={isHintShown} />
  </CanvasFrame>
);
