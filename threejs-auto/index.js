import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const settings = {
  scale: 15,
};

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  2000,
);
const canvas = document.getElementById("c");
const renderer = new THREE.WebGLRenderer({ canvas, alpha: false });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment()).texture;

const texture = new THREE.TextureLoader().load("./texture.webp");
texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
texture.repeat.set(settings.scale, settings.scale);

const bodyMaterial = new THREE.MeshPhysicalMaterial({
  color: 0x000000,
  metalness: 1,
  roughness: 0.12,
  envMapIntensity: 1.2,
});

document.querySelectorAll("#body-colors .swatch").forEach((btn) => {
  btn.addEventListener("click", () => {
    bodyMaterial.color.setHex(parseInt(btn.dataset.hex, 16));
    document
      .querySelectorAll("#body-colors .swatch")
      .forEach((b) => b.setAttribute("aria-pressed", "false"));
    btn.setAttribute("aria-pressed", "true");
  });
});

function isCarBodyPaintMesh(name) {
  const n = name.toLowerCase();
  if (
    /cylinder|sphere|tire|alloy|headlight|_glass|chrome|license|sticker|stickers|_matte|wyciroczka|orange|red_glass|rim|brake/.test(
      n,
    )
  ) {
    return false;
  }
  if (/(paint|coat)/.test(n)) return true;
  if (n.includes("plane.035__0")) return true;
  return false;
}

function setBodyMaterial(root) {
  root.traverse((o) => {
    if (!o.isMesh || !isCarBodyPaintMesh(o.name)) return;
    o.material = bodyMaterial;
  });
}

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide }),
);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

scene.add(new THREE.AmbientLight(0xffffff, 0.55));

const sun = new THREE.DirectionalLight(0xffffff, .8);
sun.position.set(6, 14, 8);
scene.add(sun);

const controls = new OrbitControls(camera, canvas);

new GLTFLoader().load("./carglb/source/car_glb.glb", (gltf) => {
  const root = gltf.scene;
  scene.add(root);
  setBodyMaterial(root);

  const box = new THREE.Box3().setFromObject(root);
  root.position.y += -box.min.y;
  const mid = new THREE.Box3()
    .setFromObject(root)
    .getCenter(new THREE.Vector3());
  root.position.x -= mid.x;
  root.position.z -= mid.z;

  const b = new THREE.Box3().setFromObject(root);
  const s = b.getSize(new THREE.Vector3());
  const d = Math.max(6, s.length() * 1.1);
  b.getCenter(controls.target);
  camera.position.set(d * 0.55, d * 0.3, d * 0.75);
  controls.update();
});

function render() {
  requestAnimationFrame(render);
  controls.update();
  renderer.render(scene, camera);
}
render();
