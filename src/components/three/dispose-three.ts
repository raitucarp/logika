import * as THREE from "three";
import { castArray, compact, flatMap, values } from "lodash-es";

export interface DisposableTexturePack {
  readonly [key: string]: {
    readonly map: THREE.Texture;
    readonly bumpMap: THREE.Texture;
    readonly roughnessMap: THREE.Texture;
  };
}

/** A scene node that may carry geometry and material: meshes, lines and points. */
type DrawableNode = THREE.Object3D & {
  readonly geometry?: THREE.BufferGeometry;
  readonly material?: THREE.Material | THREE.Material[];
};

/** The material slots that may hold a texture owned by the material. */
const MATERIAL_TEXTURE_SLOTS = ["map", "bumpMap", "roughnessMap", "emissiveMap", "alphaMap", "normalMap"] as const;

/** Pre-order flatten of the scene graph (same visiting order as `Object3D.traverse`). */
const flattenTree = (node: THREE.Object3D): THREE.Object3D[] => [node, ...flatMap(node.children, flattenTree)];

const isDrawableNode = (node: THREE.Object3D): node is DrawableNode => "geometry" in node || "material" in node;

const isTexture = (slotValue: unknown): slotValue is THREE.Texture => slotValue instanceof THREE.Texture;

const materialTextures = (material: THREE.Material): THREE.Texture[] => {
  const slotValues = MATERIAL_TEXTURE_SLOTS.map((textureSlot): unknown => Reflect.get(material, textureSlot));
  return slotValues.filter(isTexture);
};

const packTexturesOf = (texturePack: DisposableTexturePack = {}) =>
  flatMap(values(texturePack), ({ map, bumpMap, roughnessMap }) => [map, bumpMap, roughnessMap]);

export function disposeSceneResources(scene: THREE.Scene, texturePack?: DisposableTexturePack) {
  const drawableNodes = flattenTree(scene).filter(isDrawableNode);
  const nodeGeometries = compact(drawableNodes.map(({ geometry }) => geometry));
  const nodeMaterials = flatMap(drawableNodes, ({ material }) => compact(castArray(material)));
  const geometries = new Set(nodeGeometries);
  const materials = new Set(nodeMaterials);
  const ownedTextures = flatMap([...materials], materialTextures);
  const textures = new Set([...ownedTextures, ...packTexturesOf(texturePack)]);

  geometries.forEach((geometry) => geometry.dispose());
  textures.forEach((texture) => texture.dispose());
  materials.forEach((material) => material.dispose());
}
