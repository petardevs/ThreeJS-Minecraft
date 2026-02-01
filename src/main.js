import * as THREE from "https://unpkg.com/three@0.161.0/build/three.module.js";
import { FlyControls } from "./controls/fly-controls.js";
import { createKeyboard } from "./input/keyboard.js";
import { InventoryBar } from "./ui/inventory.js";
import { World } from "./world/world.js";

const canvas = document.getElementById("game");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x8cc7ff);
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 6, 12);

const light = new THREE.DirectionalLight(0xffffff, 0.9);
light.position.set(15, 25, 10);
scene.add(light);
scene.add(new THREE.AmbientLight(0xffffff, 0.35));

const keyboard = createKeyboard();
const controls = new FlyControls(camera, canvas);

const world = new World(scene);
await world.init();
world.buildIsland(10, 10, 3);

const inventoryItems = [
  { type: "grass", icon: "assets/textures/minecraft/grass-top.png" },
  { type: "dirt", icon: "assets/textures/minecraft/dirt.png" },
  { type: "oakLog", icon: "assets/textures/minecraft/oak-log.png" },
  { type: "oakLeaves", icon: "assets/textures/minecraft/oak-leaves.png" },
  { type: "oakPlanks", icon: "assets/textures/minecraft/oak-planks.png" },
  null,
  null,
  null,
  null,
];

const inventory = new InventoryBar(document.getElementById("inventory"), inventoryItems);

const highlightGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02, 1.02, 1.02));
const highlightMat = new THREE.LineBasicMaterial({ color: 0xffff66 });
const highlight = new THREE.LineSegments(highlightGeo, highlightMat);
highlight.visible = false;
scene.add(highlight);

const raycaster = new THREE.Raycaster();
let currentHit = null;

function updateHighlight() {
  raycaster.setFromCamera({ x: 0, y: 0 }, camera);
  const hits = raycaster.intersectObjects(world.group.children, false);
  if (hits.length) {
    currentHit = hits[0];
    highlight.position.copy(currentHit.object.position);
    highlight.visible = true;
  } else {
    currentHit = null;
    highlight.visible = false;
  }
}

function handlePointerLockChange() {
  const locked = document.pointerLockElement === canvas;
  controls.setEnabled(locked);
  document.getElementById("hint").style.opacity = locked ? 0 : 1;
}

document.addEventListener("pointerlockchange", handlePointerLockChange);
canvas.addEventListener("click", () => {
  if (document.pointerLockElement !== canvas) {
    canvas.requestPointerLock();
  }
});

document.addEventListener("mousedown", (event) => {
  if (document.pointerLockElement !== canvas) {
    return;
  }
  if (!currentHit) {
    return;
  }

  const hitPos = currentHit.object.position;

  if (event.button === 0) {
    world.removeBlock(hitPos.x, hitPos.y, hitPos.z);
  }

  if (event.button === 2) {
    if (!currentHit.face) {
      return;
    }
    const normal = currentHit.face.normal;
    const placePos = {
      x: hitPos.x + normal.x,
      y: hitPos.y + normal.y,
      z: hitPos.z + normal.z,
    };
    const selected = inventory.getSelectedType();
    if (selected) {
      world.addBlock(placePos.x, placePos.y, placePos.z, selected);
    }
  }
});

document.addEventListener("contextmenu", (event) => event.preventDefault());

document.addEventListener("keydown", (event) => {
  if (event.code.startsWith("Digit")) {
    const num = Number(event.code.replace("Digit", ""));
    if (!Number.isNaN(num)) {
      inventory.handleNumberKey(num);
    }
  }
});

document.addEventListener(
  "wheel",
  (event) => {
    if (event.deltaY > 0) {
      inventory.selectNext();
    } else if (event.deltaY < 0) {
      inventory.selectPrev();
    }
  },
  { passive: true }
);

let lastTime = performance.now();
function animate(time) {
  const delta = Math.min((time - lastTime) / 1000, 0.05);
  lastTime = time;

  controls.update(delta, keyboard);
  updateHighlight();

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
