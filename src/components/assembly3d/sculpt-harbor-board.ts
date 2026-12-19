import * as THREE from "three";
import { flatMap, forEach, includes, map, range, toPairs } from "lodash-es";
import { match } from "ts-pattern";
import type { HarborMats } from "./sculpt-harbor-mats";
import { place } from "./sculpt-mirror-shelf";

/** The example lanes of the old map, as "row-column" cells of V × V (1-based harbours). */
const EXAMPLE_CELLS = ["1-1", "1-2", "1-3", "2-3"];
const PITCH = 0.17;

/** Step 5 · E ⊆ V²: a harbour-master's peg board, 4 × 4 holes, gold lamps in the cells of E. */
export function makePairBoard(mats: HarborMats) {
  const { darkTeak, teak, gold, lamp, pegOff } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(0.06, 0.62, 0.06), darkTeak, -0.42, 0.31, 0));
  group.add(place(new THREE.BoxGeometry(0.06, 0.62, 0.06), darkTeak, 0.42, 0.31, 0));
  const board = place(new THREE.BoxGeometry(0.8, 0.8, 0.05), teak, 0, 0.62, 0);
  const frame = place(new THREE.BoxGeometry(0.86, 0.04, 0.07), gold, 0, 1.03, 0);
  group.add(board, frame);
  const pegGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.05, 14);
  group.add(
    ...flatMap(range(1, 5), (r) =>
      map(range(1, 5), (c) => {
        const isOn = includes(EXAMPLE_CELLS, `${r}-${c}`);
        const isDiagonal = r === c;
        const pegMat = match({ isOn, isDiagonal })
          .with({ isOn: true }, () => lamp)
          .with({ isDiagonal: true }, () => gold)
          .otherwise(() => pegOff);
        const peg = place(pegGeo, pegMat, (c - 2.5) * PITCH, 0.62 + (2.5 - r) * PITCH, 0.045);
        peg.rotation.x = Math.PI / 2;
        return peg;
      })
    )
  );
  return group;
}

/** Paints the old harbour map: four numbered harbours, a loop at 1, lanes 1→2, 1→3, 2→3, harbour 4 alone. */
function paintMap(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#f1e2bd";
    ctx.fillRect(0, 0, 512, 256);
    const seat: Record<string, [number, number]> = { "1": [110, 90], "2": [260, 90], "3": [260, 200], "4": [410, 90] };
    ctx.strokeStyle = "#7a2412";
    ctx.lineWidth = 6;
    const line = ([ax, ay]: [number, number], [bx, by]: [number, number]) => {
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
      const angle = Math.atan2(by - ay, bx - ax);
      const tip = [bx - Math.cos(angle) * 30, by - Math.sin(angle) * 30];
      ctx.fillStyle = "#7a2412";
      ctx.beginPath();
      ctx.moveTo(tip[0], tip[1]);
      ctx.lineTo(tip[0] - Math.cos(angle - 0.45) * 22, tip[1] - Math.sin(angle - 0.45) * 22);
      ctx.lineTo(tip[0] - Math.cos(angle + 0.45) * 22, tip[1] - Math.sin(angle + 0.45) * 22);
      ctx.fill();
    };
    forEach([["1", "2"], ["1", "3"], ["2", "3"]], ([a, b]) => line(seat[a], seat[b]));
    ctx.beginPath();
    ctx.arc(110, 42, 28, 0, Math.PI * 2);
    ctx.stroke();
    forEach(toPairs(seat), ([id, [x, y]]) => {
      ctx.fillStyle = "#1f6f78";
      ctx.beginPath();
      ctx.arc(x, y, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fdf3dc";
      ctx.font = "bold 30px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(id, x, y + 1);
    });
  }
  return new THREE.CanvasTexture(canvas);
}

/** Step 6 · G = ⟨V, E⟩: a lontar map scroll on two rollers, one for V and one for E, unrolled on a stand. */
export function makeMapScroll(mats: HarborMats) {
  const { darkTeak, teak, gold } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(0.9, 0.06, 0.4), darkTeak, 0, 0.03, 0));
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.4), new THREE.MeshStandardMaterial({ map: paintMap(), roughness: 0.85, side: THREE.DoubleSide }));
  sheet.rotation.x = -Math.PI / 2.6;
  sheet.position.set(0, 0.22, 0);
  sheet.castShadow = true;
  group.add(sheet);
  const rollerGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.46, 14);
  forEach([-1, 1], (side) => {
    const roller = place(rollerGeo, teak, side * 0.42, 0.22, 0);
    roller.rotation.x = -Math.PI / 2.6;
    const knob = place(new THREE.SphereGeometry(0.04, 12, 10), gold, side * 0.42, 0.31, -0.23);
    group.add(roller, knob);
  });
  return group;
}
