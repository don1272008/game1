/**
 * velocity-rush/src/camera/CameraManager.js
 * Owns the Three.js PerspectiveCamera and handles aspect updates.
 */

import * as THREE from 'three';
import { Constants } from '../utils/Constants.js';

/**
 * @typedef {Object} CameraManagerOptions
 * @property {number} aspect
 * @property {number} fov
 * @property {number} near
 * @property {number} far
 */

export class CameraManager {
  /**
   * @param {CameraManagerOptions} options
   */
  constructor(options) {
    /** @type {THREE.PerspectiveCamera} */
    this.camera = new THREE.PerspectiveCamera(options.fov, options.aspect, options.near, options.far);

    // Basic setup; no gameplay.
    this.camera.position.set(0, 2, 6);
    this.camera.lookAt(0, 0, 0);

    /** @type {boolean} */
    this.isDirty = true;
  }

  /**
   * Update camera aspect ratio.
   * @param {number} aspect
   */
  setAspect(aspect) {
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  /**
   * Update per frame if needed.
   */
  update() {
    // Foundation only: camera remains static.
  }

  /**
   * @returns {THREE.Camera}
   */
  getCamera() {
    return this.camera;
  }
}

