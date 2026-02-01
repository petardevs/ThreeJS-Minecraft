import * as THREE from "https://unpkg.com/three@0.161.0/build/three.module.js";

export class FlyControls {
  constructor(camera, domElement) {
    this.camera = camera;
    this.domElement = domElement;
    this.enabled = false;
    this.yaw = 0;
    this.pitch = 0;
    this.moveSpeed = 8;
    this.lookSpeed = 0.0024;

    this.camera.rotation.order = "YXZ";

    this._onMouseMove = this._onMouseMove.bind(this);
    document.addEventListener("mousemove", this._onMouseMove);
  }

  setEnabled(enabled) {
    this.enabled = enabled;
  }

  _onMouseMove(event) {
    if (!this.enabled) {
      return;
    }
    this.yaw -= event.movementX * this.lookSpeed;
    this.pitch -= event.movementY * this.lookSpeed;

    const maxPitch = Math.PI / 2 - 0.01;
    this.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.pitch));

    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
  }

  update(delta, input) {
    if (!this.enabled) {
      return;
    }

    const move = new THREE.Vector3();
    if (input.forward) move.z -= 1;
    if (input.backward) move.z += 1;
    if (input.left) move.x -= 1;
    if (input.right) move.x += 1;
    if (input.up) move.y += 1;
    if (input.down) move.y -= 1;

    if (move.lengthSq() > 0) {
      move.normalize();
      const yawRotation = new THREE.Euler(0, this.yaw, 0, "YXZ");
      move.applyEuler(yawRotation);
      this.camera.position.addScaledVector(move, this.moveSpeed * delta);
    }
  }
}
