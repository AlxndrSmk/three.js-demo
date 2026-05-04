import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RectAreaLightHelper } from "three/addons/helpers/RectAreaLightHelper.js";

const canvas = document.getElementById("c");
const renderer = new THREE.WebGLRenderer({ antialias: true, canvas });
renderer.shadowMap.enabled = true;
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const fov = 45;
const aspect = window.innerWidth / window.innerHeight;
const near = 0.1;
const far = 100;
const camera = new THREE.PerspectiveCamera(fov, aspect, near, far);
camera.position.set(0, 10, 20);

const scene = new THREE.Scene();
const controls = new OrbitControls(camera, canvas);

const planeSize = 40;
const loader = new THREE.TextureLoader();
const texture = loader.load("./images/checker.png");
texture.wrapS = THREE.RepeatWrapping;
texture.wrapT = THREE.RepeatWrapping;
texture.magFilter = THREE.NearestFilter;
texture.colorSpace = THREE.SRGBColorSpace;
const repeats = planeSize / 2;
texture.repeat.set(repeats, repeats);

const planeGeo = new THREE.PlaneGeometry(planeSize, planeSize);
const planeMat = new THREE.MeshStandardMaterial({
  map: texture,
  side: THREE.DoubleSide,
});
const mesh = new THREE.Mesh(planeGeo, planeMat);
mesh.rotation.x = Math.PI * -0.5;
mesh.receiveShadow = true;
scene.add(mesh);

const color = 0xffffff;
const intensity = 2;
const light = new THREE.DirectionalLight(color, intensity);
light.castShadow = true;
light.position.set(10, 18, 12);
scene.add(light);

{
  const radius = 2;
  const widthSegments = 32;
  const heightSegments = 16;
  const sphereGeo = new THREE.SphereGeometry(
    radius,
    widthSegments,
    heightSegments,
  );
  const sphereMat = new THREE.MeshPhongMaterial({ color: "red" });
  const mesh = new THREE.Mesh(sphereGeo, sphereMat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.position.set(0, 4, 0);
  scene.add(mesh);
}

function render() {
  requestAnimationFrame(render);
  controls.update();
  renderer.render(scene, camera);
}
render();
