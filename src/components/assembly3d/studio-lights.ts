import * as THREE from "three";

/** The low warm sun that casts every shadow on the stage. */
function makeKeyLight() {
  const keyLight = new THREE.DirectionalLight(0xffebd0, 2.75);
  const { position, shadow } = keyLight;
  const { camera: shadowCamera } = shadow;
  position.set(6.5, 11, 5.5);
  keyLight.castShadow = true;
  shadow.mapSize.set(2048, 2048);
  shadow.bias = -0.0004;
  shadow.radius = 3.5;
  Object.assign(shadowCamera, { near: 1, far: 25, left: -4.5, right: 4.5, top: 4.5, bottom: -4.5 });
  return keyLight;
}

/** Sky and ground light, the sun, a cool rim from behind and a warm bounce from the front. */
export function addStudioLights(scene: THREE.Scene) {
  const skyLight = new THREE.HemisphereLight(0xfff4e0, 0x3b2c20, 0.42);
  const keyLight = makeKeyLight();
  const rimLight = new THREE.DirectionalLight(0x7fd8e8, 1.15);
  rimLight.position.set(-7, 5, -6);
  const warmBounce = new THREE.PointLight(0xf6b95b, 1.1, 10);
  warmBounce.position.set(0, 1.8, 2.5);
  scene.add(skyLight, keyLight, rimLight, warmBounce);
}

/** An invisible floor that only shows the shadows falling on it. */
export function addShadowFloor(scene: THREE.Scene) {
  const floorGeometry = new THREE.PlaneGeometry(20, 20);
  const floorMaterial = new THREE.ShadowMaterial({ opacity: 0.28 });
  const shadowFloor = new THREE.Mesh(floorGeometry, floorMaterial);
  shadowFloor.rotation.x = -Math.PI / 2;
  shadowFloor.position.y = -0.96;
  shadowFloor.receiveShadow = true;
  scene.add(shadowFloor);
}
