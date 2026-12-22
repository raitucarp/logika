import { useEffect } from "react";
import { useThree, type RootState } from "@react-three/fiber";

type Point = readonly [number, number, number];

interface CameraAimProps {
  /** The point the camera looks at, in metres of the world. */
  readonly target: Point;
}

const cameraOf = ({ camera }: RootState) => camera;

/** Turns the stage's camera toward one point; without it, three looks at the origin. */
export function CameraAim({ target }: CameraAimProps) {
  const camera = useThree(cameraOf);
  const [x, y, z] = target;
  const aim = () => {
    camera.lookAt(x, y, z);
  };
  useEffect(aim, [camera, x, y, z]);
  return null;
}
