import * as THREE from "three";

export function makeLabelSprite(text: string, backgroundColor = "#1e293b", textColor = "#ffffff") {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = backgroundColor;
    context.beginPath();
    context.roundRect(16, 20, 224, 88, 28);
    context.fill();
    context.strokeStyle = "rgba(255,255,255,0.45)";
    context.lineWidth = 4;
    context.stroke();

    context.fillStyle = textColor;
    context.font = "bold 46px system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, 128, 66);
  }
  const tex = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({ map: tex, transparent: true });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(1.25, 0.62, 1);
  return sprite;
}
