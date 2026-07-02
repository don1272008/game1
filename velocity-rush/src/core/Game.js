/**
 * velocity-rush/src/core/Game.js
 * Game orchestration (no gameplay): wires Renderer + Scene + Camera + main loop.
 * Uses Three.js WebGLRenderer configured for WebGL2, shadows, physically-correct lighting,
 * and ACES Filmic tone mapping.
 */

import * as THREE from 'three';
import { MainScene } from '../scene/MainScene.js';
import { CameraManager } from '../camera/CameraManager.js';
import { Renderer } from './Renderer.js';
import { Constants } from '../utils/constants.js';

/**
 * @typedef {Object} GameOptions
 * @property {HTMLCanvasElement|null|undefined} canvas - Optional canvas element.
 */

/**
 * Central entry for the engine foundation.
 */
export class Game {
  /**
   * @param {GameOptions} options
   */
  constructor(options = {}) {
    /** @type {HTMLCanvasElement|null|undefined} */
    this.canvas = options.canvas;

    /** @type {Renderer} */
    this.renderer = new Renderer({ canvas: this.canvas });

    /** @type {MainScene} */
    this.scene = new MainScene();

    /** @type {CameraManager} */
    this.cameraManager = new CameraManager({
      aspect: this.renderer.getAspect(),
      fov: Constants.CAMERA_FOV,
      near: Constants.CAMERA_NEAR,
      far: Constants.CAMERA_FAR
    });

    /** @type {boolean} */
    this.isRunning = false;

    /** @type {number} */
    this._lastTime = 0;

    /** @type {ResizeObserver|null} */
    this._resizeObserver = null;

    // Bind methods.
    this._onResize = this._onResize.bind(this);
    this._tick = this._tick.bind(this);
  }

  /**
   * Starts the renderer + scene and begins the animation loop.
   */
  start() {
    if (this.isRunning) return;
    this.isRunning = true;

    // Initial sizing.
    this.renderer.setSizeFromContainer();
    this.cameraManager.setAspect(this.renderer.getAspect());
    this.renderer.applyColorManagement();

    // Resize handling.
    this._setupResizeHandling();

    // Start loop.
    this._lastTime = performance.now();
    this._tick(this._lastTime);
  }

  /**
   * Stops the animation loop.
   */
  stop() {
    this.isRunning = false;
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
  }

  /**
   * Sets up resize handling (ResizeObserver preferred, fallback to window resize).
   */
  _setupResizeHandling() {
    const container = this.renderer.getResizeContainer();
    if (typeof ResizeObserver !== 'undefined' && container) {
      this._resizeObserver = new ResizeObserver(() => {
        this._onResize();
      });
      this._resizeObserver.observe(container);
      return;
    }

    window.addEventListener('resize', this._onResize, { passive: true });
  }

  /**
   * Handles viewport/canvas resizing.
   */
  _onResize() {
    this.renderer.setSizeFromContainer();
    this.cameraManager.setAspect(this.renderer.getAspect());
  }

  /**
   * Main animation loop.
   * @param {number} nowMs
   */
  _tick(nowMs) {
    if (!this.isRunning) return;

    const dtSeconds = Math.max(0, (nowMs - this._lastTime) / 1000);
    this._lastTime = nowMs;

    // Update engine subsystems (scene/camera configuration only; no gameplay).
    this.scene.update({ dtSeconds, timeMs: nowMs });
    this.cameraManager.update();

    // Render.
    this.renderer.render(this.scene.getThreeScene(), this.cameraManager.getCamera());

    requestAnimationFrame(this._tick);
  }
}

// Quick sanity check in dev environments: ensure Three.js is present.
if (!(THREE && typeof THREE.WebGLRenderer === 'function')) {
  // eslint-disable-next-line no-console
  console.error('Three.js is not available.');
}

