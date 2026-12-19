import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { placeObj, type ObjectionMats } from "./sculpt-objection-mats";

const BOARD_X = [-0.5, 0, 0.5];
const BOARD_Y = 0.6;

/** Carved-look glyph: dark ink on a cream panel. */
function glyphMaterial(glyph: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 176;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#f3e6c8";
    ctx.fillRect(0, 0, 256, 176);
    ctx.strokeStyle = "#8a5a2b";
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 240, 160);
    ctx.fillStyle = "#3b2414";
    ctx.font = "bold 78px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(glyph, 128, 92);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.7 });
}

/**
 * Part 4: three name boards in a row (⟨x, y⟩ · ∈ · R) and a gold rope over them. Without the rope
 * the boards are only three names; the rope is the predicate that claims they stand in a relation.
 */
export function makeNameBoards(mats: ObjectionMats, glyphs: string[]) {
  const { darkTeak, teak, gold, rope } = mats;
  const group = new THREE.Group();
  group.add(placeObj(new THREE.BoxGeometry(1.5, 0.05, 0.32), darkTeak, 0, 0.025, 0));
  const postGeo = new THREE.CylinderGeometry(0.025, 0.03, BOARD_Y, 10);
  const boardGeo = new THREE.BoxGeometry(0.4, 0.29, 0.04);
  const faceGeo = new THREE.PlaneGeometry(0.36, 0.25);
  forEach(BOARD_X, (x, i) => {
    group.add(
      placeObj(postGeo, teak, x, BOARD_Y / 2 + 0.05, -0.03),
      placeObj(boardGeo, i === 1 ? gold : darkTeak, x, BOARD_Y + 0.12, 0)
    );
    const face = new THREE.Mesh(faceGeo, glyphMaterial(glyphs[i] ?? ""));
    face.position.set(x, BOARD_Y + 0.12, 0.022);
    group.add(face);
  });
  const top = BOARD_Y + 0.28;
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(BOARD_X[0], top, 0.02),
    new THREE.Vector3(0, top + 0.42, 0.06),
    new THREE.Vector3(BOARD_X[2], top, 0.02)
  );
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.016, 8, false), rope));
  group.add(...map([BOARD_X[0], BOARD_X[2]], (x) => placeObj(new THREE.SphereGeometry(0.03, 12, 10), gold, x, top, 0.02)));
  return group;
}

/**
 * Part 5: the meeting gong in its carved gayor frame. Struck at the end of a village meeting, it
 * marks an agreement: in this context we TREAT relations as sets; we do not discover that they are.
 */
export function makeAgreementGong(mats: ObjectionMats) {
  const { darkTeak, teak, gold, bronze, rope, cream } = mats;
  const group = new THREE.Group();
  group.add(placeObj(new THREE.BoxGeometry(0.92, 0.06, 0.34), darkTeak, 0, 0.03, 0));
  const postGeo = new THREE.BoxGeometry(0.07, 0.92, 0.07);
  forEach([-0.38, 0.38], (x) => {
    group.add(
      placeObj(postGeo, teak, x, 0.52, 0),
      placeObj(new THREE.ConeGeometry(0.05, 0.12, 8), gold, x, 1.1, 0)
    );
  });
  group.add(placeObj(new THREE.BoxGeometry(0.9, 0.07, 0.08), darkTeak, 0, 0.98, 0));

  const gong = new THREE.Group();
  gong.position.set(0, 0.95, 0);
  const disc = placeObj(new THREE.CylinderGeometry(0.27, 0.27, 0.05, 40), bronze, 0, -0.42, 0);
  disc.rotation.x = Math.PI / 2;
  const boss = placeObj(new THREE.SphereGeometry(0.075, 20, 14), gold, 0, -0.42, 0.03);
  boss.scale.z = 0.6;
  const cordGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.16, 6);
  gong.add(disc, boss, placeObj(cordGeo, rope, -0.12, -0.08, 0), placeObj(cordGeo, rope, 0.12, -0.08, 0));
  disc.onBeforeRender = () => {
    gong.rotation.x = Math.sin(performance.now() * 0.0015) * 0.05;
  };
  group.add(gong);

  const mallet = new THREE.Group();
  mallet.add(
    placeObj(new THREE.CylinderGeometry(0.014, 0.014, 0.36, 8), teak, 0, 0.18, 0),
    placeObj(new THREE.SphereGeometry(0.05, 14, 12), cream, 0, 0.37, 0)
  );
  mallet.position.set(0.3, 0.06, 0.12);
  mallet.rotation.z = 0.9;
  group.add(mallet);
  return group;
}
