import * as THREE from 'three';
import type { WebGLRenderer } from 'three';

export interface CameraManagerOptions {
  renderer: WebGLRenderer;
}

/**
 * CameraManager creates a cinematic perspective camera and keeps it updated
 * for responsive resizing.
 */
export class CameraManager {
  private readonly renderer: WebGLRenderer;
  private readonly camera: THREE.PerspectiveCamera;

  constructor(options: CameraManagerOptions) {
    this.renderer = options.renderer;

    const aspect = this.renderer.domElement.clientWidth / this.renderer.domElement.clientHeight || 1;

    this.camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 4000);
    // Cinematic starting pose (slightly elevated, looking forward).
    this.camera.position.set(0, 1.75, 7.5);
    this.camera.lookAt(0, 1.4, 0);

    window.addEventListener('resize', this.onResize, { passive: true });
  }

  getCamera(): THREE.PerspectiveCamera {
    return this.camera;
  }

  private onResize = (): void => {
    const w = this.renderer.domElement.clientWidth;
    const h = this.renderer.domElement.clientHeight;
    if (w <= 1 || h <= 1) return;

    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  };

  dispose(): void {
    window.removeEventListener('resize', this.onResize);
  }
}

