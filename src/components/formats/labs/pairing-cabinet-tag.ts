import * as THREE from "three";

/** Font size as a share of a tag's height: a tag `h` px tall on screen shows text of `TAG_FONT · h` CSS px. */
export const TAG_FONT = 0.69;

const TAG_PIXELS = 128;

/** A small number tag that can be repainted (drawer codes, compartment codes, axis numbers); `aspect` = width / height. */
export interface PairingTag {
  readonly sprite: THREE.Sprite;
  readonly aspect: number;
  readonly paint: (text: string, background?: string) => void;
}

export function makeTag(background: string, foreground: string, aspect = 1.5): PairingTag {
  const canvasWidth = Math.round(TAG_PIXELS * aspect);
  const canvas = document.createElement("canvas");
  canvas.width = canvasWidth;
  canvas.height = TAG_PIXELS;
  const context = canvas.getContext("2d");
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const paint = (text: string, fill = background) => {
    if (!context) return;
    context.clearRect(0, 0, canvasWidth, TAG_PIXELS);
    context.fillStyle = fill;
    context.beginPath();
    context.roundRect(4, 4, canvasWidth - 8, TAG_PIXELS - 8, 24);
    context.fill();
    context.lineWidth = 5;
    context.strokeStyle = "rgba(59,36,20,0.55)";
    context.stroke();
    context.fillStyle = foreground;
    context.font = `bold ${Math.round(TAG_PIXELS * TAG_FONT)}px system-ui, sans-serif`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, canvasWidth / 2, TAG_PIXELS / 2 + 4);
    tex.needsUpdate = true;
  };
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sprite.scale.set(0.2 * aspect, 0.2, 1);
  sprite.renderOrder = 5;
  return { sprite, aspect, paint };
}

/** Sizes a tag so it is `height` scene units tall. */
export const sizeTag = ({ sprite, aspect }: PairingTag, height: number) => sprite.scale.set(height * aspect, height, 1);
