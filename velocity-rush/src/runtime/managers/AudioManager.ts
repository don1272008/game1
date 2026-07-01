import type { UIManager } from './UIManager';

export interface AudioManagerOptions {
  ui: UIManager;
}

/**
 * AudioManager foundation.
 *
 * No gameplay audio is implemented yet.
 */
export class AudioManager {
  private readonly ui: UIManager;

  constructor(options: AudioManagerOptions) {
    this.ui = options.ui;
  }

  init(): void {
    this.ui.setStatus('Preparing audio...');
  }

  update(_delta: number, _time: number): void {
    // No-op
  }

  dispose(): void {
    // No-op
  }
}

