import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import { makeTag, type PairingTag } from "./pairing-cabinet-tag";
import {
  BAR_Y,
  OMA_Z,
  addHall,
  beatX,
  makeBar,
  makeMallet,
  makeRowFrame,
  rowLift,
  rowZ,
} from "./diagonal-kolintang-props";

export interface BarRig {
  /** Song row k (1-based; 0 is Oma's row) and beat n (1-based). */
  readonly row: number;
  readonly beat: number;
  readonly bar: THREE.Mesh;
  readonly material: THREE.MeshStandardMaterial;
}

export interface KolintangRig {
  readonly songs: number;
  readonly beats: number;
  readonly bars: BarRig[];
  readonly oma: BarRig[];
  readonly rowTags: PairingTag[];
  readonly mallet: THREE.Group;
  /** Signature of the page painted on the bars. */
  bookSignature: string;
  lastPlay: number;
  startAt: number;
}

/** Song rows from the front, each a resonator box with its bars, and Oma Tine's row in front with her mallet. */
export function buildKolintangScene(scene: THREE.Scene, root: THREE.Group, songs: number, beats: number): KolintangRig {
  addHall(scene, root);
  const frameMaterial = new THREE.MeshStandardMaterial({ color: 0x3e2716, roughness: 0.6 });
  const railMaterial = new THREE.MeshStandardMaterial({ color: 0x8a1f1a, roughness: 0.7 });
  const omaFrame = new THREE.MeshStandardMaterial({ color: 0x1f5c6e, roughness: 0.5 });

  const rowAt = (row: number, z: number, lift: number, material: THREE.Material) => {
    const frame = makeRowFrame(beats, material, railMaterial);
    frame.position.set(0, BAR_Y + lift, z);
    root.add(frame);
    const placeSongBar = (beat: number): BarRig => {
      const { bar, material: barMaterial } = makeBar(beats, beat);
      bar.position.set(beatX(beats, beat), BAR_Y + lift, z);
      bar.userData.row = row;
      root.add(bar);
      return { row, beat, bar, material: barMaterial };
    };
    return map(range(1, beats + 1), placeSongBar);
  };
  const createBar = (song: number) => rowAt(song, rowZ(song), rowLift(song), frameMaterial);

  const bars = flatMap(range(1, songs + 1), createBar);
  const oma = rowAt(0, OMA_Z, -0.06, omaFrame);
  const createRowTag = (song: number) => {
    const tag = makeTag(song === 0 ? "#1f5c6e" : "#2f343c", "#f3e2c0", 0.3);
    const z = song === 0 ? OMA_Z : rowZ(song);
    tag.sprite.position.set(beatX(beats, 0) - 0.12, BAR_Y + (song === 0 ? -0.06 : rowLift(song)) + 0.08, z);
    root.add(tag.sprite);
    return tag;
  };
  const rowTags = map(range(songs + 1), createRowTag);
  const placeBeatTag = (beat: number) => {
    const tag = makeTag("#2f343c", "#f3e2c0", 0.22);
    tag.paint(String(beat));
    tag.sprite.position.set(beatX(beats, beat), BAR_Y + rowLift(songs) + 0.22, rowZ(songs) - 0.1);
    root.add(tag.sprite);
  };
  forEach(range(1, beats + 1), placeBeatTag);

  const mallet = makeMallet();
  mallet.position.set(beatX(beats, beats + 1), BAR_Y + 0.3, OMA_Z + 0.1);
  root.add(mallet);
  return { songs, beats, bars, oma, rowTags, mallet, bookSignature: "", lastPlay: 0, startAt: 0 };
}
