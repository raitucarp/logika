import { useRef, type RefObject } from "react";
import { useFrame, useThree, type RootState } from "@react-three/fiber";
import { OrthographicCamera } from "three";
import { useStageMotion } from "@/components/daluang/stage-motion";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import type { HarbourLayout } from "./harbour-layout";
import { HarbourSetup } from "./harbour-setup";
import { useHarbourView } from "./HarbourCamera";
import type { HarbourState } from "./play/harbour-types";

interface CameraShakeProps {
  readonly layout: HarbourLayout;
  readonly latest: RefObject<HarbourState>;
}

/** A mistake jolts the harbour: a few centimetres, for a third of a second, dying away. */
const SHAKE = { size: 0.12, seconds: 0.32, rate: 85 } as const;

const cameraOf = ({ camera }: RootState) => camera;

/** Shakes the camera after a mistake and puts it back exactly where the framing wants it. */
export function CameraShake({ layout, latest }: CameraShakeProps) {
  const camera = useThree(cameraOf);
  const view = useHarbourView(layout);
  const isMoving = useStageMotion();
  const wasShaking = useRef(false);
  const shake = () => {
    if (!(camera instanceof OrthographicCamera)) return;
    const { shakenAt, now } = latest.current;
    const age = shakenAt === null ? SHAKE.seconds : now - shakenAt;
    const isShaking = isMoving && age < SHAKE.seconds;
    if (!isShaking && !wasShaking.current) return;
    wasShaking.current = isShaking;
    const size = isShaking ? SHAKE.size * (1 - age / SHAKE.seconds) : 0;
    const across = Math.sin(age * SHAKE.rate) * size;
    const along = Math.cos(age * SHAKE.rate * 0.9) * size;
    const moved = ([x, y, z]: Place): Place => [x + across, y, z - along];
    HarbourSetup.frameCamera(camera, { ...view, position: moved(view.position), target: moved(view.target) });
  };
  useFrame(shake);
  return null;
}
