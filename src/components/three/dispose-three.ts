import * as THREE from "three";
import { castArray, compact, flatMap, values } from "lodash-es";

export interface DisposableTexturePack {
  [key: string]: {
    map: THREE.Texture;
    bumpMap: THREE.Texture;
    roughnessMap: THREE.Texture;
  };
}

/** Pre-order flatten of the scene graph (same visiting order as `Object3D.traverse`). */
const flattenTree = (obj: THREE.Object3D): THREE.Object3D[] => [obj, ...flatMap(obj.children, flattenTree)];

const materialTextures = (m: THREE.Material): THREE.Texture[] => {
  const t = m as THREE.MeshStandardMaterial;
  return compact([t.map, t.bumpMap, t.roughnessMap, t.emissiveMap, t.alphaMap, t.normalMap]);
};

export function disposeSceneResources(
  scene: THREE.Scene,
  texturePack?: DisposableTexturePack
) {
  const meshes = flattenTree(scene) as THREE.Mesh[];
  const geometries = new Set(compact(meshes.map((mesh) => mesh.geometry)));
  const materials = new Set(flatMap(meshes, (mesh) => compact(castArray(mesh.material))));
  const packTextures = flatMap(values(texturePack ?? {}), (set) => [set.map, set.bumpMap, set.roughnessMap]);
  const textures = new Set([...flatMap([...materials], materialTextures), ...packTextures]);

  geometries.forEach((g) => g.dispose());
  textures.forEach((t) => t.dispose());
  materials.forEach((m) => m.dispose());
}
