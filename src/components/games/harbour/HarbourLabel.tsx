import React, { useLayoutEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { Group } from "three";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import * as Blocks from "@/components/ui/Blocks";
import { PinnedLabel } from "./pinned-label";

interface HarbourLabelProps extends React.PropsWithChildren {
  readonly place: Place;
  /** Pixel size of the lettering; everything in the label is measured in it. */
  readonly size: number;
  readonly className: string;
  /** Higher keeps its place when labels crowd; the others rise clear of it. */
  readonly priority?: number;
  /** Sits centred on its point and never moves aside: a sign on its board, a chip on its crate. */
  readonly isFixed?: boolean;
  /** Metres from the label's point down to the foot of what it names; other labels keep off that thing. */
  readonly bodyDepth?: number;
}

/**
 * Lettering pinned to a point of the harbour, drawn by the page over the scene. It stays inside the stage, below the
 * board's chips and cards, and never catches the pointer: clicks go through to the scene.
 */
export const HarbourLabel = ({
  place,
  size,
  className,
  priority = 0,
  isFixed = false,
  bodyDepth = 0,
  children,
}: HarbourLabelProps) => {
  const anchorRef = useRef<Group>(null);
  const labelRef = useRef<PinnedLabel | null>(null);
  const { gl: renderer, camera, size: canvasSize } = useThree();
  const host = renderer.domElement.parentElement;

  const pin = () => {
    if (!host) return undefined;
    const label = new PinnedLabel(host);
    labelRef.current = label;
    const unpin = () => {
      labelRef.current = null;
      label.dispose();
    };
    return unpin;
  };
  useLayoutEffect(pin, [host]);

  const lettering = { fontSize: size };
  const content = (
    <Blocks.Box className={className} style={lettering}>
      {children}
    </Blocks.Box>
  );
  const drawAndPlace = () => {
    const { current: label } = labelRef;
    const { current: anchor } = anchorRef;
    label?.draw(content, priority, isFixed, bodyDepth);
    if (label && anchor) label.follow(anchor, camera, canvasSize);
  };
  useLayoutEffect(drawAndPlace);

  const keepUp = () => {
    const { current: label } = labelRef;
    const { current: anchor } = anchorRef;
    if (label && anchor) label.follow(anchor, camera, canvasSize);
  };
  useFrame(keepUp);

  return <group ref={anchorRef} position={place} />;
};
