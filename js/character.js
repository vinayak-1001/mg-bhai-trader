// MG Bhai 3D character (assets/mg-bhiyyaa.glb).
// Still by default; while the mouse is over it, it turns toward the mouse. On leave it eases back to front.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const card = document.querySelector('.card3d');
const box = document.querySelector('.card3d__model');
if (card && box) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  box.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x1a1408, 0.6));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(1.5, 2, 3); scene.add(key);
  const rim = new THREE.DirectionalLight(0xc9a24a, 2.2); rim.position.set(-2, 1.5, -2.5); scene.add(rim);   // gold edge light, matches the site

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
  const pivot = new THREE.Group(); scene.add(pivot);

  const size = () => {
    const w = box.clientWidth, h = box.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    draw();
  };
  const draw = () => renderer.render(scene, camera);

  new GLTFLoader().load('assets/mg-bhiyyaa.glb', gltf => {
    const model = gltf.scene;
    const b = new THREE.Box3().setFromObject(model);
    const c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
    model.position.sub(c);                 // centre on the pivot so it turns in place
    pivot.add(model);
    const fit = (s.y / 2) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.position.set(0, 0, fit * 1.12);
    camera.lookAt(0, 0, 0);
    size();
  });
  new ResizeObserver(size).observe(box);

  // follow the mouse: turn toward the side the mouse is on (no full spin); back to front when it leaves.
  // Nothing moves while the mouse is away: the render loop stops once it is back at front.
  const MAX_Y = THREE.MathUtils.degToRad(55), MAX_X = THREE.MathUtils.degToRad(6);
  let ty = 0, tx = 0, hover = false, running = false, last = 0;
  const loop = t => {
    const dt = last ? Math.min((t - last) / 1000, 0.05) : 0; last = t;
    const k = 1 - Math.exp(-dt * 7);                       // smooth ease toward the target
    pivot.rotation.y += (ty - pivot.rotation.y) * k;
    pivot.rotation.x += (tx - pivot.rotation.x) * k;
    if (!hover && Math.abs(pivot.rotation.y) < 1e-3 && Math.abs(pivot.rotation.x) < 1e-3) {
      pivot.rotation.set(0, 0, 0); running = false; last = 0; renderer.setAnimationLoop(null);
    }
    draw();
  };
  const start = () => { if (!running) { running = true; renderer.setAnimationLoop(loop); } };
  card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    const nx = THREE.MathUtils.clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);   // -1 left … 1 right
    const ny = THREE.MathUtils.clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);   // -1 top … 1 bottom
    hover = true; ty = nx * MAX_Y; tx = ny * MAX_X;
    start();
  });
  const home = () => { hover = false; ty = tx = 0; start(); };
  card.addEventListener('pointerleave', home);
  card.addEventListener('pointercancel', home);
}
