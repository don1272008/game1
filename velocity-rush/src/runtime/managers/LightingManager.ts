import * as THREE from 'three';

export interface LightingManagerOptions {
  scene: THREE.Scene;
}

/**
 * LightingManager foundation.
 *
 * Sets up physically-based lighting primitives.
 * No gameplay logic; only environment lighting.
 */
export class LightingManager {
  private readonly scene: THREE.Scene;

  public readonly hemisphereLight: THREE.HemisphereLight;
  public readonly directionalLight: THREE.DirectionalLight;

  constructor(options: LightingManagerOptions) {
    this.scene = options.scene;

    this.hemisphereLight = new THREE.HemisphereLight(0xcadffb, 0x0e1320, 0.35);

    this.directionalLight = new THREE.DirectionalLight(0xffffff, 2.15);
    this.directionalLight.position.set(10, 18, 8);
    this.directionalLight.castShadow = false;

    // physicallyCorrectLights baseline is set on renderer.
  }

  init(): void {
    this.scene.add(this.hemisphereLight);
    this.scene.add(this.directionalLight);
  }

  update(_delta: number, _time: number): void {
    // No-op until time-of-day animation exists.
  }

  dispose(): void {
    this.scene.remove(this.hemisphereLight, this.directionalLight);
    this.hemisphereLight.dispose?.();
    // DirectionalLight doesn't have dispose(); safe removal only.
  }
}

