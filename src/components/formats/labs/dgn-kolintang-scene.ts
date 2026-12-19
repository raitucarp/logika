import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import { makeTag, type PaiTag } from "./pai-cabinet-props";
import { BAR_Y, OMA_Z, addHall, beatX, makeBar, makeMallet, makeRowFrame, rowLift, rowZ } from "./dgn-kolintang-props";

export interface BarRig {
  /** Song row k (1-based; 0 is Oma's row) and beat n (1-based). */
  readonly k: number;
  readonly n: number;
  readonly bar: THREE.Mesh;
  readonly mat: THREE.MeshStandardMaterial;
}

export interface KolintangRig {
  readonly songs: number;
  readonly beats: number;
  readonly bars: BarRig[];
  readonly oma: BarRig[];
  readonly rowTags: PaiTag[];
  readonly mallet: THREE.Group;
  /** Signature of the page painted on the bars. */
  bookSig: string;
  lastPlay: number;
  startAt: number;
}

/** Song rows from the front, each a resonator box with its bars, and Oma Tine's row in front with her mallet. */
export function buildKolintangScene(scene: THREE.Scene, root: THREE.Group, songs: number, beats: number): KolintangRig {
  addHall(scene, root);
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x3e2716, roughness: 0.6 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x8a1f1a, roughness: 0.7 });
  const omaFrame = new THREE.MeshStandardMaterial({ color: 0x1f5c6e, roughness: 0.5 });

  const rowAt = (k: number, z: number, lift: number, mat: THREE.Material) => {
    const frame = makeRowFrame(beats, mat, railMat);
    frame.position.set(0, BAR_Y + lift, z);
    root.add(frame);
    return map(range(1, beats + 1), (n): BarRig => {
      const { bar, mat: barMat } = makeBar(beats, n);
      bar.position.set(beatX(beats, n), BAR_Y + lift, z);
      bar.userData.row = k;
      root.add(bar);
      return { k, n, bar, mat: barMat };
    });
  };

  const bars = flatMap(range(1, songs + 1), (k) => rowAt(k, rowZ(k), rowLift(k), frameMat));
  const oma = rowAt(0, OMA_Z, -0.06, omaFrame);
  const rowTags = map(range(songs + 1), (k) => {
    const tag = makeTag(k === 0 ? "#1f5c6e" : "#2f343c", "#f3e2c0", 0.3);
    const z = k === 0 ? OMA_Z : rowZ(k);
    tag.sprite.position.set(beatX(beats, 0) - 0.12, BAR_Y + (k === 0 ? -0.06 : rowLift(k)) + 0.08, z);
    root.add(tag.sprite);
    return tag;
  });
  forEach(range(1, beats + 1), (n) => {
    const tag = makeTag("#2f343c", "#f3e2c0", 0.22);
    tag.paint(String(n));
    tag.sprite.position.set(beatX(beats, n), BAR_Y + rowLift(songs) + 0.22, rowZ(songs) - 0.1);
    root.add(tag.sprite);
  });

  const mallet = makeMallet();
  mallet.position.set(beatX(beats, beats + 1), BAR_Y + 0.3, OMA_Z + 0.1);
  root.add(mallet);
  return { songs, beats, bars, oma, rowTags, mallet, bookSig: "", lastPlay: 0, startAt: 0 };
}
