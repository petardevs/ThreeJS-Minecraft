import * as THREE from "https://unpkg.com/three@0.161.0/build/three.module.js";
import { loadBlockMaterials } from "./block-materials.js";

export class World {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);
    this.blocks = new Map();
    this.materials = null;
    this.geometry = new THREE.BoxGeometry(1, 1, 1);
  }

  async init() {
    this.materials = await loadBlockMaterials();
  }

  key(x, y, z) {
    return `${x},${y},${z}`;
  }

  addBlock(x, y, z, type) {
    const key = this.key(x, y, z);
    if (this.blocks.has(key) || !this.materials) {
      return null;
    }

    const material =
      type === "grass"
        ? this.materials.grass
        : type === "oakLog"
          ? this.materials.oakLog
          : type === "oakLeaves"
            ? this.materials.oakLeaves
            : type === "oakPlanks"
              ? this.materials.oakPlanks
              : this.materials.dirt;
    const mesh = new THREE.Mesh(this.geometry, material);
    mesh.position.set(x, y, z);
    mesh.userData = { type };
    this.group.add(mesh);
    this.blocks.set(key, mesh);
    return mesh;
  }

  removeBlock(x, y, z) {
    const key = this.key(x, y, z);
    const mesh = this.blocks.get(key);
    if (!mesh) {
      return;
    }
    this.group.remove(mesh);
    this.blocks.delete(key);
  }

  getBlock(x, y, z) {
    return this.blocks.get(this.key(x, y, z));
  }

  buildIsland(width, depth, height) {
    const startX = -Math.floor(width / 2);
    const startZ = -Math.floor(depth / 2);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        for (let z = 0; z < depth; z++) {
          const type = y === height - 1 ? "grass" : "dirt";
          this.addBlock(startX + x, y, startZ + z, type);
        }
      }
    }
  }
}
