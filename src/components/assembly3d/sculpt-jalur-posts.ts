import * as THREE from "three";
import { forEach, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { numberSlip } from "./sculpt-herb-materials";
import { clanHat } from "./sculpt-jalur-rowers";
import { injectiveInverse } from "@/components/formats/labs/pairing-alternative-math";
import { POSTS, type JalurMaterials, postX } from "./sculpt-jalur-materials";

const POST_HEIGHT = 0.32;

/**
 * Step 6 · Ujang's test posts on the near bank, one for each seat 1 … 18. His two-three rule seats rower ⟨n, m⟩ at 2ⁿ3ᵐ:
 * those posts fly a pennant in the clan's colour under its hat shape. Posts 5, 7, 10, 11, 13, 14, 15, 17
 * get no rower and wear a coral band: j is injective, but its inverse is only partial.
 */
export function makeTwoThreePosts(materials: JalurMaterials) {
  const { darkTeak, teak, coral, clans } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(POSTS * 0.25 + 0.1, 0.03, 0.12), darkTeak, 0, 0.015, 0));
  const placeTestPost = (postIndex: number) => {
    const x = postX(postIndex);
    const sitter = injectiveInverse(postIndex);
    group.add(place(new THREE.CylinderGeometry(0.025, 0.03, POST_HEIGHT, 10), teak, x, POST_HEIGHT / 2, 0));
    const slip = numberSlip(String(postIndex), sitter ? "#f6efe0" : "#f6c9bd", 0.12, 0.07);
    slip.position.set(x, 0.12, 0.032);
    group.add(slip);
    if (!sitter) {
      const band = place(new THREE.TorusGeometry(0.033, 0.01, 8, 18), coral, x, POST_HEIGHT * 0.75, 0);
      band.rotation.x = Math.PI / 2;
      group.add(band);
      return;
    }
    const flag = place(
      new THREE.BoxGeometry(0.1, 0.06, 0.006),
      clans[sitter.first % clans.length],
      x + 0.055,
      POST_HEIGHT - 0.04,
      0
    );
    const hat = clanHat(materials, sitter.first);
    hat.position.set(x, POST_HEIGHT + 0.04, 0);
    group.add(flag, hat);
  };
  forEach(range(1, POSTS + 1), placeTestPost);
  return group;
}
