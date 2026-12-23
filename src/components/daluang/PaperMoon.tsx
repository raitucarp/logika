import React, { useEffect, useMemo, useRef } from "react";
import { Plane } from "@react-three/drei";
import { useFrame, type RootState } from "@react-three/fiber";
import { CanvasTexture, Group, MeshBasicMaterial, OrthographicCamera, SRGBColorSpace, Vector3 } from "three";
import * as Scene from "@/components/ui/Scene";
import { useNightFade } from "./night-fade";
import { DALUANG_COLORS } from "./palette";
import { useStyleTrial } from "./style-trial";

/** Where the moon hangs, as shares of the frame from its middle: high on the left, over the empty paper. */
const ACROSS = -0.36;
const UP = 0.33;
/** The moon's radius, as a share of the frame's height. */
const RADIUS_SHARE = 0.045;
const PLANE_ARGUMENTS: [number, number] = [2, 2];
const IN_FRONT = 10;
const PICTURE_SIZE = 256;

/** The moon's picture, place and fade are written in this one class. */
class MoonHanger {
  /** Paints the moon once: a paper disc, its dark side a nila crescent cut to the disc, and an ink rim. */
  static paint(): CanvasTexture {
    const picture = document.createElement("canvas");
    picture.width = PICTURE_SIZE;
    picture.height = PICTURE_SIZE;
    const brush = picture.getContext("2d");
    const middle = PICTURE_SIZE / 2;
    const radius = middle - 10;
    if (brush) {
      brush.beginPath();
      brush.arc(middle, middle, radius, 0, Math.PI * 2);
      brush.fillStyle = DALUANG_COLORS.paper;
      brush.fill();
      brush.save();
      brush.clip();
      brush.beginPath();
      brush.arc(middle + radius * 0.55, middle - radius * 0.2, radius, 0, Math.PI * 2);
      brush.fillStyle = DALUANG_COLORS.nila;
      brush.fill();
      brush.restore();
      brush.beginPath();
      brush.arc(middle, middle, radius, 0, Math.PI * 2);
      brush.lineWidth = 7;
      brush.strokeStyle = DALUANG_COLORS.ink;
      brush.stroke();
    }
    const texture = new CanvasTexture(picture);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  }

  static create(): MeshBasicMaterial {
    return new MeshBasicMaterial({ map: MoonHanger.paint(), transparent: true, opacity: 0, depthWrite: false });
  }

  static hang(moon: Group, camera: OrthographicCamera, night: number, ink: MeshBasicMaterial): void {
    const viewWidth = (camera.right - camera.left) / camera.zoom;
    const viewHeight = (camera.top - camera.bottom) / camera.zoom;
    const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
    const up = new Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
    const back = new Vector3().setFromMatrixColumn(camera.matrixWorld, 2);
    moon.position
      .copy(camera.position)
      .addScaledVector(back, -IN_FRONT)
      .addScaledVector(right, ACROSS * viewWidth)
      .addScaledVector(up, UP * viewHeight);
    moon.quaternion.copy(camera.quaternion);
    moon.scale.setScalar(RADIUS_SHARE * viewHeight);
    moon.visible = night > 0.02;
    ink.opacity = night;
  }
}

/** Fondasi at night: a paper moon with a nila crescent of shadow, hung in the empty paper above the scene. */
export function PaperMoon() {
  const { hasFoundation } = useStyleTrial();
  const night = useNightFade();
  const moon = useRef<Group>(null);
  const ink = useMemo(() => MoonHanger.create(), []);
  const release = () => () => {
    ink.map?.dispose();
    ink.dispose();
  };
  useEffect(release, [ink]);
  const hang = ({ camera }: RootState) => {
    if (!moon.current || !(camera instanceof OrthographicCamera)) return;
    MoonHanger.hang(moon.current, camera, hasFoundation ? (night.current ?? 0) : 0, ink);
  };
  useFrame(hang);
  return (
    <Scene.Group ref={moon}>
      <Plane args={PLANE_ARGUMENTS} material={ink} />
    </Scene.Group>
  );
}
