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
const isLoadingNow = () => isLoadingAnything(useProgress.getState());

/**
 * Whether any texture is still downloading. drei's progress store changes while another component renders (a texture
 * starts loading inside useTexture), so the change is taken a moment later, never during someone else's render.
 */
function useIsLoading(): boolean {
  const [isLoading, setIsLoading] = useState(isLoadingNow);
  const follow = () => {
    const takeChange = (state: LoadingState) => {
      const settle = () => setIsLoading(isLoadingAnything(state));
      queueMicrotask(settle);
    };
    const unsubscribe = useProgress.subscribe(takeChange);
    /* Loading may have started between the first render and now, with no change left to report it. */
    takeChange(useProgress.getState());
    return unsubscribe;
  };
  useEffect(follow, []);
  return isLoading;
}

/**
 * Hands the scene the light copies first and asks for full maps only once every light copy has arrived, so the
 * full maps never compete with them for the connection. The switch runs as a transition: each surface keeps its
 * light copy on screen until its full maps are ready, instead of falling back to plain colour.
 * Lives inside the canvas, so the transition belongs to the scene's own renderer.
 */
export function TextureSharpening({ sharpest, isRevealed, children }: TextureSharpeningProps) {
  const isLoading = useIsLoading();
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
