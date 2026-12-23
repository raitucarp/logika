import { Mesh, type Color, type Material, type Object3D, type OrthographicCamera } from "three";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import type { CratePose } from "./crate-motion";
import type { HarbourView } from "./harbour-view";

/**
 * The harbour's few writes into three's own objects, kept in one class so the rest of the game stays free of
 * in-place changes: the camera's framing, the pose of a moving crate and of a porter, the glow of a chosen crate and
 * the dimming of the others.
 */
export class HarbourSetup {
  static frameCamera(camera: OrthographicCamera, { position, target, zoom }: HarbourView): void {
    camera.position.set(...position);
    camera.zoom = zoom;
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
  }

  static pose(object: Object3D, { position, scale, roll }: CratePose): void {
    object.position.set(...position);
    object.scale.setScalar(scale);
    object.rotation.set(0, 0, roll);
  }

  /** Moves the whole harbour by a few centimetres, for a shake. */
  static nudge(object: Object3D, x: number, z: number): void {
    object.position.set(x, 0, z);
  }

  /** Stands a figure on its spot: lifted, turned about the upright and leaning forward. */
  static stand(object: Object3D, [x, y, z]: Place, lift: number, turn: number, lean: number): void {
    object.position.set(x, y + lift, z);
    object.rotation.set(lean, turn, 0, "YXZ");
  }

  /** Rocks a floating thing on the water: lifted by the swell, rolled and pitched a little. */
  static sway(object: Object3D, lift: number, roll: number, pitch: number): void {
    object.position.setY(lift);
    object.rotation.set(pitch, 0, roll);
  }

  /** Swings a limb out sideways about its shoulder. */
  static swing(object: Object3D, angle: number): void {
    object.rotation.set(0, 0, angle);
  }

  static setVisible(object: Object3D, isVisible: boolean): void {
    object.visible = isVisible;
  }

  /** Sets how brightly every painted part under the object glows. */
  static glow(object: Object3D, intensity: number): void {
    const setGlow = (part: Object3D) => {
      const material = materialOf(part);
      if (material && "emissiveIntensity" in material) material.emissiveIntensity = intensity;
    };
    object.traverse(setGlow);
  }

  /** Darkens every painted part under the object by a share (0 leaves it as painted), remembering its own colour. */
  static darken(object: Object3D, share: number): void {
    const darken = (part: Object3D) => {
      const material = materialOf(part);
      if (!material || !("color" in material)) return;
      const color = material.color as Color;
      const bright: Color = material.userData.bright ?? color.clone();
      material.userData.bright = bright;
      color.copy(bright).multiplyScalar(1 - share);
    };
    object.traverse(darken);
  }
}

/** The single material of a painted mesh, if the object is one. */
const materialOf = (part: Object3D): Material | null =>
  part instanceof Mesh && !Array.isArray(part.material) ? part.material : null;
