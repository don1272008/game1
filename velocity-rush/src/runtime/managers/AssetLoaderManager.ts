import type { UIManager } from './UIManager';

export interface AssetLoaderManagerOptions {
  ui: UIManager;
}

/**
 * AssetLoaderManager foundation.
 *
 * No gameplay assets are loaded yet; this provides the loading pipeline entry
 * point for future racing assets.
 */
export class AssetLoaderManager {
  private readonly ui: UIManager;

  constructor(options: AssetLoaderManagerOptions) {
    this.ui = options.ui;
  }

  async init(): Promise<void> {
    // In a production build you would initialize loaders, fetch manifests, etc.
    // For foundation-only, we simply yield to keep boot async-structured.
    this.ui.setStatus('Loading engine modules...');
    await Promise.resolve();
  }

  dispose(): void {
    // No-op for now.
  }
}

