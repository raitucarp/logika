import * as THREE from "three";

export interface DisposableTexturePack {
  [key: string]: {
    map: THREE.Texture;
    bumpMap: THREE.Texture;
    roughnessMap: THREE.Texture;
  };
}

export function disposeSceneResources(
  scene: THREE.Scene,
  texturePack?: DisposableTexturePack
) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  scene.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) geometries.add(mesh.geometry);
    if (!mesh.material) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) {
      materials.add(m);
      const t = m as THREE.MeshStandardMaterial;
      if (t.map) textures.add(t.map);
      if (t.bumpMap) textures.add(t.bumpMap);
      if (t.roughnessMap) textures.add(t.roughnessMap);
      if (t.emissiveMap) textures.add(t.emissiveMap);
      if (t.alphaMap) textures.add(t.alphaMap);
      if (t.normalMap) textures.add(t.normalMap);
    }
  });

  if (texturePack) {
    Object.values(texturePack).forEach((set) => {
      textures.add(set.map);
      textures.add(set.bumpMap);
      textures.add(set.roughnessMap);
    });
  }

  geometries.forEach((g) => g.dispose());
  textures.forEach((t) => t.dispose());
  materials.forEach((m) => m.dispose());
}
