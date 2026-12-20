import * as THREE from "three";
import { map, minBy, sumBy } from "lodash-es";
import { match } from "ts-pattern";
import { makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { fitText, type TextFit } from "./fit";
import { textSprite } from "./sprites";
import { liftFor, toScreen, type Layout } from "./layout";
import { cellKey, type Cell } from "./rules";
import type { Labels } from "./types";
import { Box, boxOf, MarkKind, READING, READING_CAP, readingScreenY, SHIFTS } from "./mark-readings";

/** `signs`: the axis and layer signs a reading must not cover. */
export function createMarks(
  root: THREE.Group,
  layout: Layout,
  palette: GamePalette,
  labels: Labels,
  fit: TextFit,
  signs: THREE.Sprite[]
) {
  const { reefMark, doneMark } = labels;
  const { gold, ink, paper, inkSoft, soga, sage } = palette;
  const { layers, cellPosition } = layout;
  const marks = new Map<string, THREE.Object3D>();
  const readings = new Map<string, THREE.Sprite>();
  const keys = { latest: "", focus: "", isSparse: layers > 1 };

  const buoy = (text: string) => {
    const group = new THREE.Group();
    const ball = shadowed(
      new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), makeRisoMaterial({ color: gold, halftone: 0.3 }))
    );
    ball.position.y = 0.1;
    const flag = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 6), makeRisoMaterial({ color: ink })));
    flag.position.y = 0.3;
    const sign = textSprite(text, { color: ink, background: paper, border: gold, size: READING });
    group.add(ball, flag, sign);
    return { group, sign };
  };

  const reef = () => {
    const group = new THREE.Group();
    const rock = shadowed(
      new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), makeRisoMaterial({ color: inkSoft, halftone: 0.5 }))
    );
    rock.scale.set(1.2, 0.8, 1);
    rock.position.y = 0.08;
    const cross = textSprite(reefMark, { color: paper, background: soga, size: 0.24 });
    cross.position.y = 0.45;
    group.add(rock, cross);
    return group;
  };

  const caught = () => {
    const group = new THREE.Group();
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.17, 0.035, 8, 24),
      makeRisoMaterial({ color: sage, halftone: 0.2 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.07;
    const tick = textSprite(doneMark, { color: paper, background: sage, size: 0.22 });
    tick.position.y = 0.36;
    group.add(ring, tick);
    return group;
  };

  /** Re-size every reading for the current fit and show the ones there is room for. */
  const synchronize = () => {
    const boxes = map(signs, boxOf);
    const placeReading = (reading: THREE.Sprite, key: string) => {
      const { userData, parent, scale, position } = reading;
      userData.cap = keys.isSparse ? undefined : READING_CAP;
      fitText(reading, fit);
      reading.visible = !keys.isSparse || key === keys.latest || key === keys.focus;
      const at = parent?.position ?? new THREE.Vector3();
      const lift = liftFor(readingScreenY(scale.y));
      const center = toScreen(at.x, at.y + lift, at.z);
      const [halfWidth, halfHeight] = [scale.x / 2, scale.y / 2];
      const cover = ([deltaX, deltaY]: number[]) => {
        const measureOverlap = ({ x1, x0, y1, y0 }: Box) => {
          const overlapWidth =
            Math.min(center.screenX + deltaX + halfWidth, x1) - Math.max(center.screenX + deltaX - halfWidth, x0);
          const overlapHeight =
            Math.min(center.screenY + deltaY + halfHeight, y1) - Math.max(center.screenY + deltaY - halfHeight, y0);
          return Math.max(0, overlapWidth) * Math.max(0, overlapHeight);
        };
        return sumBy(boxes, measureOverlap);
      };
      // The first offset that covers nothing, else the one that covers least.
      const [deltaX, deltaY] = minBy(SHIFTS, cover) ?? [0, 0];
      position.set(deltaX / Math.SQRT2, lift + liftFor(deltaY), -deltaX / Math.SQRT2);
    };
    readings.forEach(placeReading);
  };

  const put = (cell: Cell, kind: MarkKind, text = "") => {
    const key = cellKey(cell);
    const whenMiss = () => buoy(text);
    const whenReef = () => ({ group: reef(), sign: null });
    const whenCaught = () => ({ group: caught(), sign: null });
    const made = match(kind).with("miss", whenMiss).with("reef", whenReef).with("caught", whenCaught).exhaustive();
    const node = made.group;
    node.position.copy(cellPosition(cell));
    fitText(node, fit);
    node.scale.setScalar(0.01);
    root.add(node);
    marks.set(key, node);
    if (made.sign) readings.set(key, made.sign);
    keys.latest = made.sign ? key : keys.latest;
    synchronize();
    return node;
  };

  /** The crossing under the pointer or aim (its reading is always shown). */
  const focus = (cell: Cell | null) => {
    const key = cell ? cellKey(cell) : "";
    if (key === keys.focus) return;
    keys.focus = key;
    synchronize();
  };

  const has = (cell: Cell) => marks.has(cellKey(cell));
  /** Show only the newest and focused readings (always so in a layered bay). */
  const spread = (isSparse: boolean) => {
    keys.isSparse = layers > 1 || isSparse;
    synchronize();
  };

  return { put, has, focus, synchronize, spread };
}
