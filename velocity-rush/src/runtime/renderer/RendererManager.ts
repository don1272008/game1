import * as THREE from 'three';

export interface RendererManagerOptions {
  container: HTMLElement;
}

/**
 * RendererManager sets up WebGLRenderer with production-grade color management
 * and physically correct lighting defaults.
 */
export class RendererManager {
  private readonly container: HTMLElement;
  private renderer: THREE.WebGLRenderer;

  constructor(options: RendererManagerOptions) {
    this.container = options.container;

    this.renderer = new THREE.WebGLRenderer({
      antialias: false, // We apply FXAA via post-processing as required
      powerPreference: 'high-performance',
      alpha: false
    });

    // Physically correct lighting baseline.
    this.renderer.physicallyCorrectLights = true;

    // Color management.
    // three.js r152+: use outputColorSpace + toneMapping.
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);

    this.container.appendChild(this.renderer.domElement);

    // Initial sizing to match container.
    window.addEventListener('resize', this.onResize, { passive: true });
  }

  getRenderer(): THREE.WebGLRenderer {
    return this.renderer;
  }

  private onResize = (): void => {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (w <= 1 || h <= 1) return;

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
  };

  dispose(): void {
    window.removeEventListener('resize', this.onResize);
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

