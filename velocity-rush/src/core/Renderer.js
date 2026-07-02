/**
 * velocity-rush/src/core/Renderer.js
 * Three.js WebGL2 renderer configuration (no gameplay).
 * - Enables physically correct lights
 * - ACES Filmic tone mapping
 * - Shadow support
 * - Proper color management
 * - Resize sizing via container
 */

import * as THREE from 'three';
import { Constants } from '../utils/constants.js';

/**
 * @typedef {Object} RendererOptions
 * @property {HTMLCanvasElement|null|undefined} canvas
 */

/**
 * Renderer wrapper to keep configuration out of the Game loop.
 */
export class Renderer {
  /**
   * @param {RendererOptions} options
   */
  constructor(options = {}) {
    /** @type {HTMLCanvasElement|null|undefined} */
    this.canvas = options.canvas;

    /**
     * @type {HTMLElement}
     * Container used for sizing.
     */
    this.container = document.body;

    /** @type {THREE.WebGLRenderer} */
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas || undefined,
      antialias: Constants.RENDER_ANTIALIAS,
      powerPreference: 'high-performance',
      alpha: false,
      // Three.js will request WebGL2 when available in modern browsers.
      // No explicit context attribute is exposed here, but WebGL2 is the target.
      // If WebGL2 is not available, Three.js may fallback to WebGL1.
      // This foundation still configures for best quality either way.
      premultipliedAlpha: false
    });

    // Ensure shadow maps are enabled.
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = Constants.SHADOW_MAP_TYPE;

    // Physically correct lights.
    this.renderer.physicallyCorrectLights = true;

    // Color management (Three r152+ defaults depend on renderer/outputColorSpace).
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Tone mapping: ACES Filmic.
    this.renderer.toneMapping = Constants.TONE_MAPPING;
    this.renderer.toneMappingExposure = Constants.TONE_MAPPING_EXPOSURE;

    // Avoid expensive defaults unless needed.
    this.renderer.setClearColor(Constants.CLEAR_COLOR, 1);

    // Set initial size if possible.
    this.setSizeFromContainer();

    // Enable high DPI support.
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, Constants.MAX_PIXEL_RATIO));

    // Cache bound elements for sizing.
    this.container = this._findResizeContainer();
  }

  /**
   * Attempts to use a dedicated container if present.
   * @returns {HTMLElement}
   */
  _findResizeContainer() {
    // Convention: if an element with id="app" exists, use it.
    const el = document.querySelector('#app');
    return (el && el instanceof HTMLElement) ? el : document.body;
  }

  /**
   * @returns {HTMLElement}
   */
  getResizeContainer() {
    return this.container;
  }

  /**
   * Sets renderer size from the resize container.
   */
  setSizeFromContainer() {
    if (!this.container) return;

    const rect = this.container.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width));
    const height = Math.max(1, Math.floor(rect.height));

    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, Constants.MAX_PIXEL_RATIO));
  }

  /**
   * Sets aspect ratio based on current render size.
   * @returns {number}
   */
  getAspect() {
    const size = this.renderer.getSize(new THREE.Vector2());
    return size.y === 0 ? 1 : size.x / size.y;
  }

  /**
   * Applies/ensures color management and tone mapping.
   * Separate method to allow late initialization.
   */
  applyColorManagement() {
    // Tone mapping already set in constructor; keep method for clarity.
    this.renderer.toneMapping = Constants.TONE_MAPPING;
    this.renderer.toneMappingExposure = Constants.TONE_MAPPING_EXPOSURE;

    // Output color space.
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  /**
   * @param {THREE.Scene} scene
   * @param {THREE.Camera} camera
   */
  render(scene, camera) {
    // One frame render.
    this.renderer.render(scene, camera);
  }

  /**
   * Expose underlying Three.js renderer for advanced configuration.
   * @returns {THREE.WebGLRenderer}
   */
  getThreeRenderer() {
    return this.renderer;
  }
}

