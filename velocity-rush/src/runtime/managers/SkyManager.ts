import * as THREE from 'three';

export interface SkyManagerOptions {
  scene: THREE.Scene;
}

/**
 * SkyManager foundation.
 *
 * Creates a simple dome sky/gradient mesh.
 * (No external textures; keeps project dependency-free.)
 */
export class SkyManager {
  private readonly scene: THREE.Scene;

  private skyMesh!: THREE.Mesh;

  constructor(options: SkyManagerOptions) {
    this.scene = options.scene;
  }

  init(): void {
    const radius = 500;
    const geometry = new THREE.SphereGeometry(radius, 32, 16);

    // Shader-free gradient material: stable and dependency-free.
    // We use a basic MeshStandardMaterial with emissive to simulate sky glow.
    const material = new THREE.MeshStandardMaterial({
      color: 0x8fb7ff,
      emissive: 0x3b6cff,
      emissiveIntensity: 0.25,
      roughness: 1.0,
      metalness: 0.0,
      side: THREE.BackSide
    });

    this.skyMesh = new THREE.Mesh(geometry, material);
    this.scene.add(this.skyMesh);
  }

  update(_delta: number, _time: number): void {
    // No-op until we implement day/night cycle.
  }

  dispose(): void {
    if (this.skyMesh) {
      this.scene.remove(this.skyMesh);
      this.skyMesh.geometry.dispose();
      (this.skyMesh.material as THREE.Material).dispose();
    }
  }
}

