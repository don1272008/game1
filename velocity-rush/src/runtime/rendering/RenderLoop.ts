import type * as THREE from 'three';
import type { RendererManager } from '../renderer/RendererManager';
import type { PostProcessingManager } from '../renderer/PostProcessingManager';
import type { CameraManager } from '../camera/CameraManager';
import type { AnimationManager } from '../managers/AnimationManager';
import type { EnvironmentManager } from '../managers/EnvironmentManager';
import type { LightingManager } from '../managers/LightingManager';
import type { SkyManager } from '../managers/SkyManager';
import type { AudioManager } from '../managers/AudioManager';
import type { UIManager } from '../managers/UIManager';

export interface RenderLoopOptions {
  clock: THREE.Clock;
  rendererManager: RendererManager;
  postProcessingManager: PostProcessingManager;
  cameraManager: CameraManager;
  managers: {
    animation: AnimationManager;
    environment: EnvironmentManager;
    lighting: LightingManager;
    sky: SkyManager;
    audio: AudioManager;
    ui: UIManager;
  };
}

/**
 * RenderLoop drives the engine foundation.
 *
 * Update order is chosen to keep state coherent:
 * - Camera is assumed updated by resize hooks.
 * - Environment/lighting/sky can affect visuals.
 * - Animation can drive transforms.
 * - Composer renders last.
 */
export class RenderLoop {
  private readonly clock: THREE.Clock;
  private readonly rendererManager: RendererManager;
  private readonly postProcessingManager: PostProcessingManager;
  private readonly cameraManager: CameraManager;
  private readonly managers: RenderLoopOptions['managers'];

  private running = false;
  private rafId: number | null = null;

  constructor(options: RenderLoopOptions) {
    this.clock = options.clock;
    this.rendererManager = options.rendererManager;
    this.postProcessingManager = options.postProcessingManager;
    this.cameraManager = options.cameraManager;
    this.managers = options.managers;

    // Ensure composer uses the camera.
    this.postProcessingManager.setCamera(this.cameraManager.getCamera());
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.clock.start();

    const loop = () => {
      if (!this.running) return;

      const delta = this.clock.getDelta();
      const elapsed = this.clock.getElapsedTime();

      this.managers.ui; // reserved for future UI animations / transitions
      this.managers.animation.update(delta, elapsed);
      this.managers.environment.update(delta, elapsed);
      this.managers.lighting.update(delta, elapsed);
      this.managers.sky.update(delta, elapsed);
      this.managers.audio.update(delta, elapsed);

      // Render via composer pipeline.
      this.postProcessingManager.render();

      this.rafId = requestAnimationFrame(loop);
    };

    this.rafId = requestAnimationFrame(loop);
  }

  stop(): void {
    this.running = false;
    if (this.rafId != null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}

