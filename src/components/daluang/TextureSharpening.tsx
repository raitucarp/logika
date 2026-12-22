import React, { startTransition, useEffect, useState } from "react";
import { useProgress } from "@react-three/drei";
import { TextureDetailContext, type TextureDetail } from "./texture-detail";

type LoadingState = ReturnType<typeof useProgress.getState>;

interface TextureSharpeningProps extends React.PropsWithChildren {
  /** The sharpest detail the stage's quality allows. */
  readonly sharpest: TextureDetail;
  /** The scene has been shown; full maps are never fetched before that. */
  readonly isRevealed: boolean;
}

const SMALL: TextureDetail = "small";
const FULL: TextureDetail = "full";

const isLoadingAnything = ({ active: isActive }: LoadingState) => isActive;

/**
 * Hands the scene the light copies first and asks for full maps only once every light copy has arrived, so the
 * full maps never compete with them for the connection. The switch runs as a transition: each surface keeps its
 * light copy on screen until its full maps are ready, instead of falling back to plain colour.
 * Lives inside the canvas, so the transition belongs to the scene's own renderer.
 */
export function TextureSharpening({ sharpest, isRevealed, children }: TextureSharpeningProps) {
  const isLoading = useProgress(isLoadingAnything);
  const [isSharpened, setIsSharpened] = useState(false);
  const isAllowed = sharpest === FULL && isRevealed;
  const sharpenWhenSettled = () => {
    const sharpen = () => setIsSharpened(true);
    if (isAllowed && !isLoading) startTransition(sharpen);
  };
  useEffect(sharpenWhenSettled, [isAllowed, isLoading]);
  const detail = isAllowed && isSharpened ? FULL : SMALL;
  return <TextureDetailContext.Provider value={detail}>{children}</TextureDetailContext.Provider>;
}
