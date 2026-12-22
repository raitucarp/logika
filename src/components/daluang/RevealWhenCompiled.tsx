import { useEffect } from "react";
import { useThree } from "@react-three/fiber";

/** Three can wait forever for a shader whose material was swapped while it compiled (a lower graphics quality builds
 * new ones); past this many milliseconds the scene shows anyway, compiled or not. */
const COMPILE_PATIENCE = 8000;

type Settle = () => void;

const waitPatiently = (resolve: Settle) => setTimeout(resolve, COMPILE_PATIENCE);

interface RevealWhenCompiledProps {
  readonly onReady: (isReady: boolean) => void;
}

/**
 * Compiles every shader of the scene while it is still hidden, waits two frames so the finishing passes have drawn
 * once, then lets the scene show: no shader is built after the visitor sees the first picture. If compiling never
 * reports back, the scene shows after a few seconds rather than never.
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
    const patience = new Promise<void>(waitPatiently);
    Promise.race([renderer.compileAsync(scene, camera), patience]).then(revealAfterTwoFrames, revealIfWanted);
    const cancel = () => {
      isCancelled.current = true;
    };
    return cancel;
  };
  useEffect(revealAfterCompiling, [renderer, scene, camera, onReady]);
  return null;
}
