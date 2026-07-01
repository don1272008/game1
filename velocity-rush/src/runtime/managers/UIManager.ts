import type { Clock } from 'three';

export interface UIManagerOptions {
  root: HTMLElement;
}

/**
 * Minimal landing/boot UI.
 *
 * Note: This is intentionally not a "simple website"—it is a UI foundation used
 * for boot/status messaging for the engine. No gameplay UI is implemented.
 */
export class UIManager {
  private readonly root: HTMLElement;
  private overlay!: HTMLDivElement;
  private statusEl!: HTMLDivElement;

  private lastStatus = '';

  constructor(options: UIManagerOptions) {
    this.root = options.root;
  }

  mount(): void {
    // Ensure root can position overlay
    if (getComputedStyle(this.root).position === 'static') {
      this.root.style.position = 'relative';
    }

    this.overlay = document.createElement('div');
    this.overlay.style.position = 'absolute';
    this.overlay.style.inset = '0';
    this.overlay.style.pointerEvents = 'none';
    this.overlay.style.display = 'flex';
    this.overlay.style.alignItems = 'center';
    this.overlay.style.justifyContent = 'center';
    this.overlay.style.background = 'radial-gradient(ellipse at top, rgba(0,0,0,0.35), rgba(0,0,0,0.65) 70%, rgba(0,0,0,0.85) 100%)';

    const panel = document.createElement('div');
    panel.style.pointerEvents = 'none';
    panel.style.padding = '18px 22px';
    panel.style.border = '1px solid rgba(255,255,255,0.12)';
    panel.style.borderRadius = '14px';
    panel.style.backdropFilter = 'blur(6px)';
    panel.style.background = 'rgba(10,12,18,0.35)';
    panel.style.boxShadow = '0 18px 50px rgba(0,0,0,0.45)';

    const title = document.createElement('div');
    title.textContent = 'VELOCITY RUSH';
    title.style.fontFamily = 'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial';
    title.style.fontWeight = '800';
    title.style.letterSpacing = '0.18em';
    title.style.color = 'rgba(255,255,255,0.92)';
    title.style.fontSize = '14px';
    title.style.textAlign = 'center';
    title.style.marginBottom = '10px';

    this.statusEl = document.createElement('div');
    this.statusEl.textContent = 'Initializing...';
    this.statusEl.style.fontFamily = 'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial';
    this.statusEl.style.color = 'rgba(255,255,255,0.82)';
    this.statusEl.style.fontSize = '12px';
    this.statusEl.style.textAlign = 'center';

    panel.appendChild(title);
    panel.appendChild(this.statusEl);
    this.overlay.appendChild(panel);
    this.root.appendChild(this.overlay);

    this.setStatus('Starting...');
  }

  setStatus(status: string): void {
    if (!this.statusEl) return;
    if (this.lastStatus === status) return;
    this.lastStatus = status;
    this.statusEl.textContent = status;
  }

  unmount(): void {
    this.overlay?.remove();
  }
}

