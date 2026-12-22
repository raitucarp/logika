import { forEach, head, join, map, size } from "lodash-es";
import {
  DataArrayTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
  type ColorSpace,
  type Texture,
} from "three";

const RGBA_CHANNELS = 4;
const FALLBACK_SIDE = 1;
const SMOOTH_AT_SLANTS = 4;

interface LayerSize {
  readonly width: number;
  readonly height: number;
}

/** The pixel size of a loaded texture's picture, whatever kind of picture the loader handed over. */
/** Since three r182 a texture's picture is typed unknown; only a loaded image, bitmap or canvas can be copied. */
const isDrawable = (picture: unknown): picture is CanvasImageSource =>
  picture instanceof HTMLImageElement || picture instanceof ImageBitmap || picture instanceof HTMLCanvasElement;

function sizeOf(texture: Texture | undefined): LayerSize {
  const picture: unknown = texture?.image;
  if (picture instanceof HTMLImageElement) return { width: picture.naturalWidth, height: picture.naturalHeight };
  if (picture instanceof ImageBitmap) return { width: picture.width, height: picture.height };
  return { width: FALLBACK_SIDE, height: FALLBACK_SIDE };
}

const uuidOf = (texture: Texture) => texture.uuid;
const keyOf = (variants: readonly Texture[], colorSpace: ColorSpace) =>
  `${colorSpace}:${join(map(variants, uuidOf), "|")}`;

/**
 * Stacks the painted variants of one map (colour, normal or roughness) into a single array texture, so a shader can
 * pick a variant by number. The pictures are read back through a canvas, upside down, so the stack lies the way
 * three lays an ordinary texture (its first row at the bottom) and a normal map keeps its green pointing up.
 * Each set is stacked once and shared, like the loader's own cache: a scene that is still loading renders its
 * surfaces again and again, and reading pictures back is too slow to repeat.
 */
export class LayerStack {
  private static readonly stacked = new Map<string, DataArrayTexture>();

  static colour(variants: readonly Texture[]): DataArrayTexture {
    return LayerStack.stack(variants, SRGBColorSpace);
  }

  static plain(variants: readonly Texture[]): DataArrayTexture {
    return LayerStack.stack(variants, NoColorSpace);
  }

  private static stack(variants: readonly Texture[], colorSpace: ColorSpace): DataArrayTexture {
    const key = keyOf(variants, colorSpace);
    const known = LayerStack.stacked.get(key);
    if (known) return known;
    const built = LayerStack.build(variants, colorSpace);
    LayerStack.stacked.set(key, built);
    return built;
  }

  private static build(variants: readonly Texture[], colorSpace: ColorSpace): DataArrayTexture {
    const { width, height } = sizeOf(head(variants));
    const layerLength = width * height * RGBA_CHANNELS;
    const pixels = new Uint8Array(layerLength * size(variants));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const painter = canvas.getContext("2d", { willReadFrequently: true });
    const copyLayer = (variant: Texture, index: number) => {
      const { image: picture } = variant;
      if (!painter || !isDrawable(picture)) return;
      painter.setTransform(1, 0, 0, -1, 0, height);
      painter.drawImage(picture, 0, 0, width, height);
      pixels.set(painter.getImageData(0, 0, width, height).data, index * layerLength);
    };
    forEach(variants, copyLayer);
    const stacked = new DataArrayTexture(pixels, width, height, size(variants));
    stacked.colorSpace = colorSpace;
    stacked.wrapS = RepeatWrapping;
    stacked.wrapT = RepeatWrapping;
    stacked.magFilter = LinearFilter;
    stacked.minFilter = LinearMipmapLinearFilter;
    stacked.generateMipmaps = true;
    stacked.anisotropy = SMOOTH_AT_SLANTS;
    stacked.needsUpdate = true;
    return stacked;
  }
}
