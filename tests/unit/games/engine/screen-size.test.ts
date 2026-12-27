import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { makeHitTube } from "@/components/games/engine/hit-tube";
import { screenSmallerSide } from "@/components/games/engine/screen-size";
import { TOUCH_FLOOR_PIXELS, type CanvasBounds } from "@/components/games/engine/touch-reach";

/** A board drawn at 10 CSS px per world unit, seen straight down the z axis. */
const BOARD: CanvasBounds = { left: 0, top: 0, width: 200, height: 300 };

const makeCamera = () => {
  const camera = new THREE.OrthographicCamera(-10, 10, 15, -15, 0.1, 100);
  camera.position.set(0, 0, 10);
  camera.updateMatrixWorld();
  return camera;
};

describe("screen size of a target", () => {
  it("judges a long diagonal ribbon by its hit tube's thickness, not by its box", () => {
    const ribbon = new THREE.Group();
    const path = new THREE.LineCurve3(new THREE.Vector3(-8, -12, 0), new THREE.Vector3(8, 12, 0));
    ribbon.add(makeHitTube(path, { radius: 0.22, trim: 0 }));
    const thickness = screenSmallerSide(ribbon, makeCamera(), BOARD);
    expect(thickness).toBeCloseTo(4.4, 0);
    expect(thickness).toBeLessThan(TOUCH_FLOOR_PIXELS);
  });

  it("leaves hidden hover rings and name labels out of the size", () => {
    const target = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
    const hoverRing = new THREE.Mesh(new THREE.RingGeometry(4, 5, 16), new THREE.MeshBasicMaterial());
    hoverRing.visible = false;
    const label = new THREE.Sprite(new THREE.SpriteMaterial());
    label.scale.set(20, 6, 1);
    target.add(body, hoverRing, label);
    expect(screenSmallerSide(target, makeCamera(), BOARD)).toBeCloseTo(10, 0);
  });

  it("measures a large shown body as large", () => {
    const body = new THREE.Mesh(new THREE.BoxGeometry(8, 6, 1), new THREE.MeshBasicMaterial());
    expect(screenSmallerSide(body, makeCamera(), BOARD)).toBeGreaterThanOrEqual(TOUCH_FLOOR_PIXELS);
  });
});
