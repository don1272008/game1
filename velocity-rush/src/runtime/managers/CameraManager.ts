import * as THREE from 'three';

export interface CameraManagerOptions {
  rendererDomElement: HTMLElement;
}

/**
 * CameraManager creates a cinematic perspective camera and keeps it updated
 * for responsive resizing.
 *
 * Note: We keep this camera manager as a manager (not a scene object manager)
 * to match the production-oriented architecture requirement.
 */
export class CameraManager {
  private readonly camera: THREE.PerspectiveCamera;
  private readonly domEl: HTMLElement;

  constructor(options: CameraManagerOptions) {
    this.domEl = options.rendererDomElement;

    const w = this.domEl.clientWidth;
    const h = this.domEl.clientHeight;
    const aspect = w > 0 && h > 0 ? w / h : 1;

    // Cinematic framing defaults.
    this.camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 4000);
    this.camera.position.set(0, 1.75, 7.5);
    this.camera.lookAt(0, 1.4, 0);

    window.addEventListener('resize', this.onResize, { passive: true });
  }

  getCamera(): THREE.PerspectiveCamera {
    return this.camera;
  }

  private onResize = (): void => {
    const w = this.domEl.clientWidth;
    const h = this.domEl.clientHeight;
    if (w <= 1 || h <= 1) return;

    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  };

  dispose(): void {
    window.removeEventListener('resize', this.onResize);
  }
}

