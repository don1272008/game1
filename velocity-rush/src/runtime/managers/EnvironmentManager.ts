import * as THREE from 'three';
import type { LightingManager } from './LightingManager';
import type { SkyManager } from './SkyManager';

export type EnvironmentPreset = {
  name: string;
  fogColor: THREE.Color;
  fogNear: number;
  fogFar: number;
  ambientIntensity: number;
};

export interface EnvironmentManagerOptions {
  scene: THREE.Scene;
  lighting: LightingManager;
  sky: SkyManager;
}

/**
 * EnvironmentManager foundation.
 *
 * Provides environment state and swap API.
 * Currently creates only static environment placeholders (ground plane + fog).
 */
export class EnvironmentManager {
  private readonly scene: THREE.Scene;
  private readonly lighting: LightingManager;
  private readonly sky: SkyManager;

  private currentPreset: EnvironmentPreset | null = null;

  private ground!: THREE.Mesh;

  private readonly presets: EnvironmentPreset[] = [
    {
      name: 'Overcast Neon Dusk',
      fogColor: new THREE.Color(0x0b1022),
      fogNear: 18,
      fogFar: 90,
      ambientIntensity: 0.85
    },
    {
      name: 'Sunlit Haze',
      fogColor: new THREE.Color(0xa7c6ff),
      fogNear: 30,
      fogFar: 120,
      ambientIntensity: 1.0
    }
  ];

  constructor(options: EnvironmentManagerOptions) {
    this.scene = options.scene;
    this.lighting = options.lighting;
    this.sky = options.sky;
  }

  async init(): Promise<void> {
    this.createGround();
    this.setPreset(this.presets[0].name);
    await Promise.resolve();
  }

  update(_delta: number, _time: number): void {
    // No dynamic weather/time-of-day yet.
  }

  /**
   * Swap environment preset.
   * This is the core API for dynamic environments.
   */
  setPreset(presetName: string): void {
    const preset = this.presets.find((p) => p.name === presetName);
    if (!preset) return;

    this.currentPreset = preset;

    // Fog provides depth cues.
    this.scene.fog = new THREE.Fog(preset.fogColor, preset.fogNear, preset.fogFar);

    // Lighting intensity adjustments.
    this.lighting.hemisphereLight.intensity = 0.35 * preset.ambientIntensity;
    this.lighting.directionalLight.intensity = 2.15 * preset.ambientIntensity;

    // Slight ground tint change.
    const mat = this.ground.material as THREE.MeshStandardMaterial;
    mat.color.set(preset.name === 'Sunlit Haze' ? 0xb9c7d8 : 0x1b2745);
    mat.needsUpdate = true;
  }

  getPresetName(): string {
    return this.currentPreset?.name ?? 'None';
  }

  private createGround(): void {
    const geometry = new THREE.PlaneGeometry(400, 400, 1, 1);
    const material = new THREE.MeshStandardMaterial({
      color: 0x1b2745,
      roughness: 0.95,
      metalness: 0.0
    });

    this.ground = new THREE.Mesh(geometry, material);
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.y = 0;

    this.scene.add(this.ground);
  }

  dispose(): void {
    this.scene.remove(this.ground);
    this.ground.geometry.dispose();
    (this.ground.material as THREE.Material).dispose();
  }
}

