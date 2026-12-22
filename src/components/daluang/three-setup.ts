import { RepeatWrapping, SRGBColorSpace, type LightShadow, type Texture } from "three";

/** A shader uniform: three reads its `value` each frame. */
export interface NumberUniform {
  value: number;
}

/** A shader's texture input. */
export interface TextureUniform {
  value: Texture | null;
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
}
