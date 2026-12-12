import * as THREE from "three";
import { match } from "ts-pattern";
import { makeRisoMaterial, makeTextSprite, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import type { Layout } from "./layout";
import { cellKey, type Cell } from "./rules";
import type { Labels } from "./types";

/**
 * What a cast leaves behind on its crossing: a buoy with the ripple reading
 * (empty net), a reef rock (torn net) or a tick (caught). Kept per crossing so
 * hovering it can re-explain what happened there.
 */

export type MarkKind = "miss" | "reef" | "caught";

export function createMarks(root: THREE.Group, layout: Layout, palette: GamePalette, labels: Labels) {
  const marks = new Map<string, THREE.Object3D>();

  const buoy = (text: string) => {
    const g = new THREE.Group();
    const ball = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), makeRisoMaterial({ color: palette.gold, halftone: 0.3 })));
    ball.position.y = 0.1;
    const flag = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 6), makeRisoMaterial({ color: palette.ink })));
    flag.position.y = 0.3;
    const sign = makeTextSprite(text, { color: palette.ink, background: palette.paper, border: palette.gold, size: 0.22 });
    sign.position.y = 0.58;
    g.add(ball, flag, sign);
    return g;
  };

  const reef = () => {
    const g = new THREE.Group();
    const rock = shadowed(new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), makeRisoMaterial({ color: palette.inkSoft, halftone: 0.5 })));
    rock.scale.set(1.2, 0.8, 1);
    rock.position.y = 0.08;
    const cross = makeTextSprite(labels.reefMark, { color: palette.paper, background: palette.soga, size: 0.24 });
    cross.position.y = 0.45;
    g.add(rock, cross);
    return g;
  };

  const caught = () => {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 24), makeRisoMaterial({ color: palette.sage, halftone: 0.2 }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.07;
    const tick = makeTextSprite(labels.doneMark, { color: palette.paper, background: palette.sage, size: 0.22 });
    tick.position.y = 0.36;
    g.add(ring, tick);
    return g;
  };

  const put = (cell: Cell, kind: MarkKind, text = "") => {
    const obj = match(kind)
      .with("miss", () => buoy(text))
      .with("reef", reef)
      .with("caught", caught)
      .exhaustive();
    obj.position.copy(layout.cellPos(cell));
    obj.scale.setScalar(0.01);
    root.add(obj);
    marks.set(cellKey(cell), obj);
    return obj;
  };

  const has = (cell: Cell) => marks.has(cellKey(cell));
  return { put, has };
}
