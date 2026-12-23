import {
  Color,
  OrthographicCamera,
  RepeatWrapping,
  SRGBColorSpace,
  type Camera,
  type LightShadow,
  type Object3D,
  type Material,
  type Scene,
  type Texture,
  type Vector3,
  type WebGLRenderer,
  type WebGLRenderTarget,
} from "three";

const BLACK = new Color(0, 0, 0);

/** A shader uniform: three reads its `value` each frame. */
export interface NumberUniform {
  value: number;
}

/** A shader's texture input. */
export interface TextureUniform {
  value: Texture | null;
}

/** A shader's direction input. */
export interface DirectionUniform {
  value: Vector3;
}

/**
 * Three.js is configured by writing to its own objects. Those few writes live here, in one class, so the rest of
 * the stage stays free of in-place changes.
 */
export class ThreeSetup {
  /** Lets a texture repeat across a surface instead of stretching its edge pixels. */
  static repeatEverywhere(texture: Texture): void {
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
  }

  /** Marks a texture as painted colour (sRGB), unlike normal, roughness and height maps, which hold plain numbers. */
  static holdsPaintedColour(texture: Texture): void {
    texture.colorSpace = SRGBColorSpace;
  }

  static setUniform(uniform: NumberUniform, value: number): void {
    uniform.value = value;
  }

  /** Points a shader's direction at a place, as a unit vector, without rebuilding the shader. */
  static pointAt(uniform: DirectionUniform, x: number, y: number, z: number): void {
    uniform.value.set(x, y, z).normalize();
  }

  /** Points a shader's texture at another picture without rebuilding the shader. */
  static setTextureUniform(uniform: TextureUniform, texture: Texture): void {
    uniform.value = texture;
  }

  /** Tells three to upload a texture whose pixels were made in code. */
  static markChanged(texture: Texture): void {
    texture.needsUpdate = true;
  }

  /** Throws away a shadow's depth picture so three draws a new one at the shadow's current map size. */
  static redrawShadowMap(shadow: LightShadow): void {
    shadow.map?.dispose();
    shadow.map = null;
  }

  /** Turns a camera to look straight down from a height, with −z (the far side) at the top of its picture. */
  static lookDown(camera: OrthographicCamera, height: number): OrthographicCamera {
    camera.position.set(0, height, 0);
    camera.up.set(0, 0, -1);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    return camera;
  }

  /**
   * Draws the whole scene in one material into a picture, white on black, then puts the renderer back as it was: its
   * target, clear colour, override and shadow updates (the footprint needs no shadows redrawn).
   */
  static drawFromAbove(
    renderer: WebGLRenderer,
    scene: Scene,
    camera: Camera,
    target: WebGLRenderTarget,
    material: Material
  ): void {
    const previousTarget = renderer.getRenderTarget();
    const previousClear = renderer.getClearColor(new Color());
    const previousAlpha = renderer.getClearAlpha();
    const previousOverride = scene.overrideMaterial;
    const previousBackground = scene.background;
    const wasShadowUpdating = renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate = false;
    scene.overrideMaterial = material;
    scene.background = null;
    renderer.setRenderTarget(target);
    renderer.setClearColor(BLACK, 1);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(previousTarget);
    renderer.setClearColor(previousClear, previousAlpha);
    scene.overrideMaterial = previousOverride;
    scene.background = previousBackground;
    renderer.shadowMap.autoUpdate = wasShadowUpdating;
  }

  /** Puts an object and everything in it on the silhouette layer too (see silhouette.ts). */
  static markSilhouette(root: Object3D): void {
    root.traverse(ThreeSetup.joinSilhouettes);
  }

  private static joinSilhouettes(part: Object3D): void {
    part.layers.enable(1);
  }

  /** Makes a shadow see only the objects on one layer. */
  static seeOnlySilhouettes(shadow: LightShadow, layer: number): void {
    shadow.camera.layers.set(layer);
  }

  /** Sets an orthographic camera's zoom; a perspective camera is left as it is. */
  /** Moves the drawing down by a share of the frame's height, so a drawing that rises above its middle sits centred. */
  static shiftView(camera: Camera, width: number, height: number, rise: number): void {
    if (!(camera instanceof OrthographicCamera)) return;
    camera.setViewOffset(width, height, 0, -rise * height, width, height);
    camera.updateProjectionMatrix();
  }

  static zoomTo(camera: Camera, zoom: number): void {
    if (!(camera instanceof OrthographicCamera)) return;
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
  }
}
