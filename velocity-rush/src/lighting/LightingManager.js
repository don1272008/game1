/**
 * velocity-rush/src/lighting/LightingManager.js
 * Creates a basic, production-grade light rig for physically correct rendering.
 * No gameplay objects are added here; it only sets up lights/cast shadows.
 */

import * as THREE from 'three';
import { Constants } from '../utils/Constants.js';

/**
 * @typedef {Object} LightingRig
 * @property {THREE.Object3D} rig
 */

export class LightingManager {
  constructor() {
    /** @type {THREE.Object3D} */
    this.rig = new THREE.Object3D();

    // Ambient: small amount to keep PBR materials visible.
    const ambient = new THREE.AmbientLight(0xffffff, 0.08);
    this.rig.add(ambient);

    // Directional light: main driver for shadows.
    const dir = new THREE.DirectionalLight(0xffffff, 2.5);
    dir.position.set(10, 18, 8);

    // Shadow configuration.
    dir.castShadow = true;
    dir.shadow.mapSize.set(Constants.SHADOW_MAP_WIDTH, Constants.SHADOW_MAP_HEIGHT);
    dir.shadow.bias = -0.0001;
    dir.shadow.normalBias = 0.02;

    // Use a stable shadow camera volume for predictable results.
    const camSize = 80;
    dir.shadow.camera.left = -camSize;
    dir.shadow.camera.right = camSize;
    dir.shadow.camera.top = camSize;
    dir.shadow.camera.bottom = -camSize;
    dir.shadow.camera.near = 0.5;
    dir.shadow.camera.far = 250;

    this.rig.add(dir);

    // Optional fill light for better contrast (kept low).
    const fill = new THREE.DirectionalLight(0x8db2ff, 0.6);
    fill.position.set(-15, 8, -12);
    fill.castShadow = false;
    this.rig.add(fill);

    // Expose references for future tuning.
    this.dirLight = dir;
    this.ambientLight = ambient;
    this.fillLight = fill;
  }

  /**
   * @returns {THREE.Object3D}
   */
  getRig() {
    return this.rig;
  }
}

