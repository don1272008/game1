import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader.js';

export interface PostProcessingManagerOptions {
  renderer: THREE.WebGLRenderer;
  domElement: HTMLElement;
}

/**
 * PostProcessingManager wires EffectComposer with:
 * - Bloom
 * - FXAA
 * - Tone mapping (handled by renderer defaults + composer output)
 */
export class PostProcessingManager {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly domElement: HTMLElement;

  private readonly scene: THREE.Scene;

  private composer: EffectComposer;
  private cameraForPasses: THREE.Camera;

  constructor(options: PostProcessingManagerOptions) {
    this.renderer = options.renderer;
    this.domElement = options.domElement;

    this.scene = new THREE.Scene();

    // A temporary camera for the render pass; will be set by camera manager.
    const tempCamera = new THREE.PerspectiveCamera(50, 1, 0.1, 2000);
    this.cameraForPasses = tempCamera;

    this.composer = new EffectComposer(this.renderer);
    this.composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const renderPass = new RenderPass(this.scene, this.cameraForPasses);
    this.composer.addPass(renderPass);

    // Bloom (cinematic highlights)
    const bloomStrength = 1.15;
    const bloomRadius = 0.25;
    const bloomThreshold = 0.0;
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(1, 1),
      bloomStrength,
      bloomRadius,
      bloomThreshold
    );
    this.composer.addPass(bloomPass);

    // FXAA (required)
    const fxaaPass = new ShaderPass(FXAAShader);
    fxaaPass.material.uniforms['resolution'].value.set(
      this.domElement.clientWidth,
      this.domElement.clientHeight
    );
    this.composer.addPass(fxaaPass);

    // Resize
    window.addEventListener('resize', this.onResize, { passive: true });
  }

  getScene(): THREE.Scene {
    return this.scene;
  }

  /**
   * Used by CameraManager to keep composer render pass in sync.
   */
  setCamera(camera: THREE.Camera): void {
    this.cameraForPasses = camera;
    const renderPass = this.composer.passes.find((p) => p instanceof RenderPass) as RenderPass | undefined;
    if (renderPass) {
      renderPass.camera = camera;
    }
  }

  render(): void {
    this.composer.render();
  }

  private onResize = (): void => {
    const w = this.domElement.clientWidth;
    const h = this.domElement.clientHeight;
    if (w <= 1 || h <= 1) return;

    this.composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.composer.setSize(w, h);

    // Update FXAA resolution.
    const fxaaPass = this.composer.passes.find((p: unknown) => {
      // ShaderPass instances: check shader name through material
      const pass = p as ShaderPass;
      return !!pass.material && !!pass.material.uniforms?.['resolution'];
    }) as ShaderPass | undefined;

    if (fxaaPass && fxaaPass.material.uniforms?.['resolution']) {
      fxaaPass.material.uniforms['resolution'].value.set(w, h);
    }
  };

  dispose(): void {
    window.removeEventListener('resize', this.onResize);
    this.composer?.dispose?.();
  }
}

