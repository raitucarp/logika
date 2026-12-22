import { useEffect } from "react";
import { useThree } from "@react-three/fiber";

interface RevealWhenCompiledProps {
  readonly onReady: (isReady: boolean) => void;
}

/**
 * Compiles every shader of the scene while it is still hidden, waits two frames so the finishing passes have drawn
 * once, then lets the scene show: no shader is built after the visitor sees the first picture.
 */
export function RevealWhenCompiled({ onReady }: RevealWhenCompiledProps) {
  const { gl: renderer, scene, camera } = useThree();
  const revealAfterCompiling = () => {
    const isCancelled = { current: false };
    const revealIfWanted = () => {
      if (!isCancelled.current) onReady(true);
    };
    const revealNextFrame = () => requestAnimationFrame(revealIfWanted);
    const revealAfterTwoFrames = () => requestAnimationFrame(revealNextFrame);
    renderer.compileAsync(scene, camera).then(revealAfterTwoFrames, revealIfWanted);
    const cancel = () => {
      isCancelled.current = true;
    };
    return cancel;
  };
  useEffect(revealAfterCompiling, [renderer, scene, camera, onReady]);
  return null;
}
