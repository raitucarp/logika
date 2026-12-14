import * as THREE from "three";
import { forEach, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { numberSlip } from "./sculpt-herb-mats";
import { clanHat } from "./sculpt-jalur-rowers";
import { jInverse } from "@/components/formats/labs/pal-math";
import { POSTS, type JalurMats, postX } from "./sculpt-jalur-mats";

const POST_H = 0.32;

/**
 * Step 6 · Ujang's test posts on the near bank, one for each seat 1 … 18. His two-three rule seats rower ⟨n, m⟩ at 2ⁿ3ᵐ:
 * those posts fly a pennant in the clan's colour under its hat shape. Posts 5, 7, 10, 11, 13, 14, 15, 17
 * get no rower and wear a coral band: j is injective, but its inverse is only partial.
 */
export function makeTwoThreePosts(mats: JalurMats) {
  const g = new THREE.Group();
  g.add(place(new THREE.BoxGeometry(POSTS * 0.25 + 0.1, 0.03, 0.12), mats.darkTeak, 0, 0.015, 0));
  forEach(range(1, POSTS + 1), (k) => {
    const x = postX(k);
    const sitter = jInverse(k);
    g.add(place(new THREE.CylinderGeometry(0.025, 0.03, POST_H, 10), mats.teak, x, POST_H / 2, 0));
    const slip = numberSlip(String(k), sitter ? "#f6efe0" : "#f6c9bd", 0.12, 0.07);
    slip.position.set(x, 0.12, 0.032);
    g.add(slip);
    if (!sitter) {
      const band = place(new THREE.TorusGeometry(0.033, 0.01, 8, 18), mats.coral, x, POST_H * 0.75, 0);
      band.rotation.x = Math.PI / 2;
      g.add(band);
      return;
    }
    const flag = place(new THREE.BoxGeometry(0.1, 0.06, 0.006), mats.clans[sitter.n % mats.clans.length], x + 0.055, POST_H - 0.04, 0);
    const hat = clanHat(mats, sitter.n);
    hat.position.set(x, POST_H + 0.04, 0);
    g.add(flag, hat);
  });
  return g;
}
