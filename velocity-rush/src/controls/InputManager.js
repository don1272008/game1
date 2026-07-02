/**
 * velocity-rush/src/controls/InputManager.js
 * Foundation-only input manager.
 * No gameplay bindings are implemented yet; this exists to keep the architecture complete.
 */

export class InputManager {
  constructor() {
    // Keep a minimal internal state for future gameplay/controller implementation.
    this.state = {
      // Movement
      forward: false,
      backward: false,
      left: false,
      right: false,

      // Actions
      accelerate: false,
      brake: false
    };

    // Bind handlers.
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);

    // Track keyboard input (no gameplay usage yet).
    window.addEventListener('keydown', this._onKeyDown, { passive: false });
    window.addEventListener('keyup', this._onKeyUp, { passive: false });
  }

  /**
   * @param {KeyboardEvent} e
   */
  _onKeyDown(e) {
    switch (e.code) {
      case 'KeyW':
      case 'ArrowUp':
        this.state.forward = true;
        break;
      case 'KeyS':
      case 'ArrowDown':
        this.state.backward = true;
        break;
      case 'KeyA':
      case 'ArrowLeft':
        this.state.left = true;
        break;
      case 'KeyD':
      case 'ArrowRight':
        this.state.right = true;
        break;
      case 'Space':
        this.state.accelerate = true;
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
        this.state.brake = true;
        break;
      default:
        break;
    }

    // Prevent page scrolling while focused on game controls.
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
  }

  /**
   * @param {KeyboardEvent} e
   */
  _onKeyUp(e) {
    switch (e.code) {
      case 'KeyW':
      case 'ArrowUp':
        this.state.forward = false;
        break;
      case 'KeyS':
      case 'ArrowDown':
        this.state.backward = false;
        break;
      case 'KeyA':
      case 'ArrowLeft':
        this.state.left = false;
        break;
      case 'KeyD':
      case 'ArrowRight':
        this.state.right = false;
        break;
      case 'Space':
        this.state.accelerate = false;
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
        this.state.brake = false;
        break;
      default:
        break;
    }
  }

  /**
   * Clears input state.
   */
  reset() {
    this.state.forward = false;
    this.state.backward = false;
    this.state.left = false;
    this.state.right = false;
    this.state.accelerate = false;
    this.state.brake = false;
  }

  /**
   * Clean up listeners.
   */
  dispose() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
  }
}

