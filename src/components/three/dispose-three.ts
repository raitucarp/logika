import * as THREE from "three";
import { castArray, compact, flatMap, values } from "lodash-es";

type TextureSlot = "map" | "bumpMap" | "roughnessMap" | "emissiveMap" | "normalMap" | "alphaMap";

interface CreatePackTextureInput {
  map: THREE.Texture;
  bumpMap: THREE.Texture;
  roughnessMap: THREE.Texture;
}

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
export const flattenTree = (node: THREE.Object3D): THREE.Object3D[] => [node, ...flatMap(node.children, flattenTree)];

const isDrawableNode = (node: THREE.Object3D): node is DrawableNode => "geometry" in node || "material" in node;

const isTexture = (slotValue: unknown): slotValue is THREE.Texture => slotValue instanceof THREE.Texture;

const materialTextures = (material: THREE.Material): THREE.Texture[] => {
  const createSlotValue = (textureSlot: TextureSlot): unknown => Reflect.get(material, textureSlot);
  const slotValues = MATERIAL_TEXTURE_SLOTS.map(createSlotValue);
  return slotValues.filter(isTexture);
};

const createPackTexture = ({ map, bumpMap, roughnessMap }: CreatePackTextureInput) => [map, bumpMap, roughnessMap];

const packTexturesOf = (texturePack: DisposableTexturePack = {}) => flatMap(values(texturePack), createPackTexture);

const createNodeGeometry = ({ geometry }: DrawableNode) => geometry;
const createNodeMaterial = ({ material }: DrawableNode) => compact(castArray(material));
const disposeGeometry = (geometry: THREE.BufferGeometry) => geometry.dispose();
const disposeTexture = (texture: THREE.Texture) => texture.dispose();
const disposeMaterial = (material: THREE.Material) => material.dispose();

export function disposeSceneResources(scene: THREE.Scene, texturePack?: DisposableTexturePack) {
  const drawableNodes = flattenTree(scene).filter(isDrawableNode);
  const nodeGeometries = compact(drawableNodes.map(createNodeGeometry));
  const nodeMaterials = flatMap(drawableNodes, createNodeMaterial);
  const geometries = new Set(nodeGeometries);
  const materials = new Set(nodeMaterials);
  const ownedTextures = flatMap([...materials], materialTextures);
  const textures = new Set([...ownedTextures, ...packTexturesOf(texturePack)]);

  geometries.forEach(disposeGeometry);
  textures.forEach(disposeTexture);
  materials.forEach(disposeMaterial);
}
