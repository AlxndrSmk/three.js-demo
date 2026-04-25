import * as THREE from "three";
import { GUI } from "three/addons/libs/lil-gui.module.min.js";

class AxisGridHelper {
  /**
   * @param {THREE.Object3D} node
   * @param {number} [units]  масштаб сетки/осей; по умолчанию 5, если не передано
   */
  constructor(node, units) {
    const u = Math.max(1, units == null ? 5 : units);
    const group = new THREE.Group();
    const axes = new THREE.AxesHelper(u);
    const grid = new THREE.GridHelper(u * 2, u);
    group.add(axes);
    group.add(grid);
    node.add(group);
    this._group = group;
  }
  get visible() {
    return this._group.visible;
  }
  set visible(v) {
    this._group.visible = v;
  }
}

const canvas = document.getElementById("c");

const solarSystem = new THREE.Object3D();
const earthOrbit = new THREE.Object3D();
const moonOrbit = new THREE.Object3D();
earthOrbit.position.x = 10;
moonOrbit.position.x = 2;
const scene = new THREE.Scene();

const fov = 75;
const aspect = window.innerWidth / Math.max(1, window.innerHeight);
const camera = new THREE.PerspectiveCamera(fov, aspect, 0.1, 1000);
camera.position.set(0, 50, 0);
camera.up.set(0, 0, 1);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
const objects = [];

const radius = 1;
const widthSegments = 6;
const heightSegments = 6;
const sphereGeometry = new THREE.SphereGeometry(
  radius,
  widthSegments,
  heightSegments,
);

const color = 0xffffff;
const intensity = 500;
const light = new THREE.PointLight(color, intensity);

const sunMaterial = new THREE.MeshPhongMaterial({ emissive: 0xffff00 });
const earthMaterial = new THREE.MeshPhongMaterial({
  color: 0x2233ff,
  emissive: 0x112244,
});
const moonMaterial = new THREE.MeshPhongMaterial({
  color: 0x888888,
  emissive: 0x222222,
});

const sunMesh = new THREE.Mesh(sphereGeometry, sunMaterial);
const earthMesh = new THREE.Mesh(sphereGeometry, earthMaterial);
const moonMesh = new THREE.Mesh(sphereGeometry, moonMaterial);

sunMesh.scale.set(5, 5, 5);
moonMesh.scale.set(0.5, 0.5, 0.5);

solarSystem.add(sunMesh);
solarSystem.add(earthOrbit);
earthOrbit.add(earthMesh);
earthOrbit.add(moonOrbit);
moonOrbit.add(moonMesh);

scene.add(light);
scene.add(solarSystem);

objects.push(sunMesh);
objects.push(earthMesh);
objects.push(solarSystem);
objects.push(earthOrbit);
objects.push(moonMesh);

const gui = new GUI();

function makeAxisGrid(node, label, units) {
  const helper = new AxisGridHelper(node, units);
  gui.add(helper, "visible").name(label);
}

makeAxisGrid(solarSystem, "solarSystem", 25);
makeAxisGrid(sunMesh, "sunMesh");
makeAxisGrid(earthOrbit, "earthOrbit");
makeAxisGrid(earthMesh, "earthMesh");
makeAxisGrid(moonMesh, "moonMesh");

function render(t) {
  const time = t * 0.001;
  objects.forEach((obj) => {
    obj.rotation.y = time;
  });

  renderer.render(scene, camera);
  requestAnimationFrame(render);
}
requestAnimationFrame(render);
