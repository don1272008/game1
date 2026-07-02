/**
 * velocity-rush/src/loaders/AssetLoader.js
 * Asset loading foundation.
 * This project foundation does not load gameplay assets yet, but this loader exists
 * for production architecture completeness.
 */

import * as THREE from 'three';

/**
 * @typedef {Object} AssetLoaderOptions
 * @property {THREE.LoadingManager|null|undefined} loadingManager
 */

export class AssetLoader {
  /**
   * @param {AssetLoaderOptions} options
   */
  constructor(options = {}) {
    /** @type {THREE.LoadingManager} */
    this.loadingManager = options.loadingManager || new THREE.LoadingManager();

    /**
     * @type {Map<string, any>}
     */
    this.cache = new Map();
  }

  /**
   * Loads a GLTF/GLB model and caches it.
   * @param {string} url
   * @returns {Promise<any>}
   */
  async loadGLTF(url) {
    const cached = this.cache.get(url);
    if (cached) return cached;

    const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
    const loader = new GLTFLoader(this.loadingManager);

    const result = await new Promise((resolve, reject) => {
      loader.load(
        url,
        (gltf) => resolve(gltf),
        undefined,
        (err) => reject(err)
      );
    });

    this.cache.set(url, result);
    return result;
  }

  /**
   * Loads a texture and caches it.
   * @param {string} url
   * @returns {Promise<THREE.Texture>}
   */
  async loadTexture(url) {
    const cached = this.cache.get(url);
    if (cached) return cached;

    const { TextureLoader } = await import('three');
    // TextureLoader is available from three/examples in some versions;
    // but Three.js re-exports it from examples via proper build.

    const loader = new TextureLoader(this.loadingManager);

    const texture = await new Promise((resolve, reject) => {
      loader.load(
        url,
        (t) => resolve(t),
        undefined,
        (err) => reject(err)
      );
    });

    // Color textures usually should be in sRGB; heuristic: user will override if needed.
    // Here we assume most albedo textures are sRGB.
    if (texture && texture.colorSpace === undefined) {
      texture.colorSpace = THREE.SRGBColorSpace;
    }

    this.cache.set(url, texture);
    return texture;
  }

  /**
   * Clears cached assets.
   */
  clearCache() {
    this.cache.clear();
  }
}

