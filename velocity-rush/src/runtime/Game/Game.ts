import { AssetLoaderManager } from '../managers/AssetLoaderManager';
import { AnimationManager } from '../managers/AnimationManager';
import { AudioManager } from '../managers/AudioManager';
import { CameraManager } from '../managers/CameraManager';
import { EnvironmentManager } from '../managers/EnvironmentManager';
import { LightingManager } from '../managers/LightingManager';
import { PostProcessingManager } from '../renderer/PostProcessingManager';
import { RendererManager } from '../renderer/RendererManager';
import { SkyManager } from '../managers/SkyManager';
import { UIManager } from '../managers/UIManager';
import { RenderLoop } from '../rendering/RenderLoop';

import type { Clock } from 'three';
import { Clock as ThreeClock } from 'three';

export interface GameOptions {
  domElement: HTMLElement;
}

/**
 * Game orchestrator.
 *
 * Responsibilities:
 * - Create core renderer/camera/composer objects
 * - Initialize managers in the correct boot order
 * - Run the responsive render loop
 * - Provide a single update entry point for the engine foundation
 */
export class Game {
  private readonly domElement: HTMLElement;

  // Core subsystems
  private rendererManager!: RendererManager;
  private postProcessingManager!: PostProcessingManager;
  private cameraManager!: CameraManager;

  // Managers
  private assetLoader!: AssetLoaderManager;
  private animationManager!: AnimationManager;
  private lightingManager!: LightingManager;
  private skyManager!: SkyManager;
  private environmentManager!: EnvironmentManager;
  private audioManager!: AudioManager;
  private uiManager!: UIManager;

  // Loop
  private renderLoop!: RenderLoop;
  private clock: Clock = new ThreeClock();

  constructor(options: GameOptions) {
    this.domElement = options.domElement;
  }

  /**
   * Boot sequence. No gameplay is created here; we only initialize the engine foundation.
   */
  async start(): Promise<void> {
    // 1) UI boot
    this.uiManager = new UIManager({
      root: this.domElement
    });
    this.uiManager.mount();
    this.uiManager.setStatus('Booting engine...');

    // 2) Core renderer + postprocessing
    this.rendererManager = new RendererManager({
      container: this.domElement
    });

    this.postProcessingManager = new PostProcessingManager({
      renderer: this.rendererManager.getRenderer(),
      domElement: this.domElement
    });

    // 3) Camera
    this.cameraManager = new CameraManager({
      renderer: this.rendererManager.getRenderer()
    });

    // 4) Managers
    this.assetLoader = new AssetLoaderManager({ ui: this.uiManager });
    this.animationManager = new AnimationManager();
    this.lightingManager = new LightingManager({ scene: this.postProcessingManager.getScene() });
    this.skyManager = new SkyManager({ scene: this.postProcessingManager.getScene() });
    this.environmentManager = new EnvironmentManager({
      scene: this.postProcessingManager.getScene(),
      lighting: this.lightingManager,
      sky: this.skyManager
    });
    this.audioManager = new AudioManager({ ui: this.uiManager });

    // 5) Initialize managers (async where needed)
    this.uiManager.setStatus('Preparing assets...');
    await this.assetLoader.init();

    this.uiManager.setStatus('Initializing environment...');
    await this.environmentManager.init();

    // Managers that depend on environment state
    this.uiManager.setStatus('Finalizing lighting & sky...');
    this.skyManager.init();
    this.lightingManager.init();

    // 6) Render loop
    this.uiManager.setStatus('Starting renderer...');
    this.renderLoop = new RenderLoop({
      clock: this.clock,
      rendererManager: this.rendererManager,
      postProcessingManager: this.postProcessingManager,
      cameraManager: this.cameraManager,
      managers: {
        animation: this.animationManager,
        environment: this.environmentManager,
        lighting: this.lightingManager,
        sky: this.skyManager,
        audio: this.audioManager,
        ui: this.uiManager
      }
    });

    this.renderLoop.start();

    // 7) Done
    this.uiManager.setStatus('Engine ready.');
  }

  /**
   * Shutdown hook for production-ready lifecycle support.
   */
  async stop(): Promise<void> {
    this.renderLoop?.stop();
    this.rendererManager?.dispose();
    this.postProcessingManager?.dispose();
    this.uiManager?.unmount();
  }
}

