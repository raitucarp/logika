import * as THREE from "three";
import { times } from "lodash-es";

/** The Banda Sea: a deep round basin with a lighter shallow ring and a few foam specks. */
export function makeSea() {
  const group = new THREE.Group();
  const deep = new THREE.Mesh(
    new THREE.CylinderGeometry(3.6, 3.7, 0.2, 64),
    new THREE.MeshStandardMaterial({ color: 0x135f78, roughness: 0.25, metalness: 0.2 })
  );
  deep.position.y = -0.1;
  const shallow = new THREE.Mesh(
    new THREE.RingGeometry(3.35, 3.6, 64),
    new THREE.MeshStandardMaterial({ color: 0x2fa1b3, roughness: 0.3, side: THREE.DoubleSide })
  );
  shallow.rotation.x = -Math.PI / 2;
  shallow.position.y = 0.005;
  const foamMaterial = new THREE.MeshBasicMaterial({ color: 0xdff6f5, transparent: true, opacity: 0.5 });
  const createSpeck = (index: number) => {
    const angle = index * 2.4;
    const radius = 0.6 + ((index * 37) % 26) / 10;
    const speck = new THREE.Mesh(new THREE.CircleGeometry(0.035, 8), foamMaterial);
    speck.rotation.x = -Math.PI / 2;
    speck.position.set(Math.cos(angle) * radius, 0.006, Math.sin(angle) * radius);
    return speck;
  };
  const foam = times(18, createSpeck);
  group.add(deep, shallow, ...foam);
  return group;
}

/** Wide name plate "4 · Batu Sunyi" drawn on a canvas sprite. */
export function makeNamePlate(text: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "rgba(15,23,42,0.82)";
    context.beginPath();
    context.roundRect(12, 24, 488, 80, 40);
    context.fill();
    context.fillStyle = "#fdf3dc";
    context.font = "bold 44px system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, 256, 66);
  }
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthTest: false })
  );
  sprite.scale.set(1.2, 0.3, 1);
  return sprite;
}
