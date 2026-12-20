import * as THREE from "three";
import { constant, flatMap, forEach, includes, map, range, toPairs } from "lodash-es";
import { match } from "ts-pattern";
import type { HarborMaterials } from "./sculpt-harbor-materials";
import { place } from "./sculpt-mirror-shelf";

/** The example lanes of the old map, as "row-column" cells of V × V (1-based harbours). */
const EXAMPLE_CELLS = ["1-1", "1-2", "1-3", "2-3"];
const PITCH = 0.17;

/** Step 5 · E ⊆ V²: a harbour-master's peg board, 4 × 4 holes, gold lamps in the cells of E. */
export function makePairBoard(materials: HarborMaterials) {
  const { darkTeak, teak, gold, lamp, pegOff } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(0.06, 0.62, 0.06), darkTeak, -0.42, 0.31, 0));
  group.add(place(new THREE.BoxGeometry(0.06, 0.62, 0.06), darkTeak, 0.42, 0.31, 0));
  const board = place(new THREE.BoxGeometry(0.8, 0.8, 0.05), teak, 0, 0.62, 0);
  const frame = place(new THREE.BoxGeometry(0.86, 0.04, 0.07), gold, 0, 1.03, 0);
  group.add(board, frame);
  const pegGeometry = new THREE.CylinderGeometry(0.035, 0.035, 0.05, 14);
  const createPegRow = (index: number) => {
    const createPeg = (otherIndex: number) => {
      const isOn = includes(EXAMPLE_CELLS, `${index}-${otherIndex}`);
      const isDiagonal = index === otherIndex;
      const pegMaterial = match({ isOn, isDiagonal })
        .with({ isOn: true }, constant(lamp))
        .with({ isDiagonal: true }, constant(gold))
        .otherwise(constant(pegOff));
      const peg = place(pegGeometry, pegMaterial, (otherIndex - 2.5) * PITCH, 0.62 + (2.5 - index) * PITCH, 0.045);
      peg.rotation.x = Math.PI / 2;
      return peg;
    };
    return map(range(1, 5), createPeg);
  };
  group.add(...flatMap(range(1, 5), createPegRow));
  return group;
}

/** Paints the old harbour map: four numbered harbours, a loop at 1, lanes 1→2, 1→3, 2→3, harbour 4 alone. */
function paintMap(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#f1e2bd";
    context.fillRect(0, 0, 512, 256);
    const seat: Record<string, [number, number]> = { "1": [110, 90], "2": [260, 90], "3": [260, 200], "4": [410, 90] };
    context.strokeStyle = "#7a2412";
    context.lineWidth = 6;
    const line = ([axis, startY]: [number, number], [boxX, by]: [number, number]) => {
      context.beginPath();
      context.moveTo(axis, startY);
      context.lineTo(boxX, by);
      context.stroke();
      const angle = Math.atan2(by - startY, boxX - axis);
      const tip = [boxX - Math.cos(angle) * 30, by - Math.sin(angle) * 30];
      context.fillStyle = "#7a2412";
      context.beginPath();
      context.moveTo(tip[0], tip[1]);
      context.lineTo(tip[0] - Math.cos(angle - 0.45) * 22, tip[1] - Math.sin(angle - 0.45) * 22);
      context.lineTo(tip[0] - Math.cos(angle + 0.45) * 22, tip[1] - Math.sin(angle + 0.45) * 22);
      context.fill();
    };
    const drawHarborLane = ([first, second]: string[]) => line(seat[first], seat[second]);
    forEach(
      [
        ["1", "2"],
        ["1", "3"],
        ["2", "3"],
      ],
      drawHarborLane
    );
    context.beginPath();
    context.arc(110, 42, 28, 0, Math.PI * 2);
    context.stroke();
    const paintHarborSeat = ([id, [x, y]]: [string, [number, number]]) => {
      context.fillStyle = "#1f6f78";
      context.beginPath();
      context.arc(x, y, 26, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#fdf3dc";
      context.font = "bold 30px Georgia, serif";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(id, x, y + 1);
    };
    forEach(toPairs(seat), paintHarborSeat);
  }
  return new THREE.CanvasTexture(canvas);
}

/** Step 6 · G = ⟨V, E⟩: a lontar map scroll on two rollers, one for V and one for E, unrolled on a stand. */
export function makeMapScroll(materials: HarborMaterials) {
  const { darkTeak, teak, gold } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(0.9, 0.06, 0.4), darkTeak, 0, 0.03, 0));
  const sheet = new THREE.Mesh(
    new THREE.PlaneGeometry(0.8, 0.4),
    new THREE.MeshStandardMaterial({ map: paintMap(), roughness: 0.85, side: THREE.DoubleSide })
  );
  sheet.rotation.x = -Math.PI / 2.6;
  sheet.position.set(0, 0.22, 0);
  sheet.castShadow = true;
  group.add(sheet);
  const rollerGeometry = new THREE.CylinderGeometry(0.035, 0.035, 0.46, 14);
  const placeScrollRoller = (side: number) => {
    const roller = place(rollerGeometry, teak, side * 0.42, 0.22, 0);
    roller.rotation.x = -Math.PI / 2.6;
    const knob = place(new THREE.SphereGeometry(0.04, 12, 10), gold, side * 0.42, 0.31, -0.23);
    group.add(roller, knob);
  };
  forEach([-1, 1], placeScrollRoller);
  return group;
}
