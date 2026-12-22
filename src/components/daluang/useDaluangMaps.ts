import { useTexture } from "@react-three/drei";
import { RepeatWrapping, SRGBColorSpace } from "three";

/** The painted textures in public/images/tekstur/, each with tile, normal and roughness maps from derive-maps. */
export type DaluangTexture =
  | "anyaman-rotan"
  | "atap-ijuk"
  | "bata-terakota"
  | "batik-nila"
  | "batu-andesit"
  | "batu-sungai"
  | "batu-urat-emas"
  | "beton-anyam"
  | "daun-pisang"
  | "kayu-jati-serat"
  | "kayu-jati-ukir"
  | "lambung-sirkuit"
  | "panel-surya-anyam"
  | "papan-kayu-aus"
  | "pasir-pantai"
  | "perunggu-patina"
  | "prada-lak"
  | "seng-bercat"
  | "serat-daluang"
  | "tanah-rumput"
  | "tegel-kunci"
  | "tenun-soga"
  | "terazo-pasar";

const MAP_FOLDER = "/images/tekstur/peta";
/** The texture carries the colour; a tinted material would muddy it. */
const UNTINTED = "#ffffff";

const mapPathsOf = (texture: DaluangTexture) => ({
  map: `${MAP_FOLDER}/${texture}-ubin.webp`,
  normalMap: `${MAP_FOLDER}/${texture}-normal.webp`,
  roughnessMap: `${MAP_FOLDER}/${texture}-kasar.webp`,
});

/**
 * Material props for one painted texture, repeated `repeat` times across a surface: spread them onto any standard,
 * physical or drei material after its look. Tiling is set through R3F's dashed props, never by changing the loaded
 * texture in place. A texture is loaded once and shared, so every surface using it shares one repeat.
 */
export function useDaluangMaps(texture: DaluangTexture, repeat = 1) {
  const maps = useTexture(mapPathsOf(texture));
  const tiling: [number, number] = [repeat, repeat];
  return {
    ...maps,
    /* The painted texture also decides where a glowing look glows (prada: the gold, not the lacquer); a look that
       does not glow keeps a black emissive, so it changes nothing there. */
    emissiveMap: maps.map,
    color: UNTINTED,
    "map-colorSpace": SRGBColorSpace,
    "map-wrapS": RepeatWrapping,
    "map-wrapT": RepeatWrapping,
    "map-repeat": tiling,
    "normalMap-wrapS": RepeatWrapping,
    "normalMap-wrapT": RepeatWrapping,
    "normalMap-repeat": tiling,
    "roughnessMap-wrapS": RepeatWrapping,
    "roughnessMap-wrapT": RepeatWrapping,
    "roughnessMap-repeat": tiling,
  };
}
