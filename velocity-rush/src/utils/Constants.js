/**
 * velocity-rush/src/utils/Constants.js
 * Shared engine constants.
 *
 * NOTE:
 * The project is designed for a production-grade codebase.
 * Some toolchains running on case-insensitive file systems may accidentally create
 * different-cased paths (e.g., constants.js). This file exists to guarantee the
 * canonical import target: ../utils/Constants.js.
 */

import * as THREE from 'three';

export const Constants = {
  // Camera
  CAMERA_FOV: 60,
  CAMERA_NEAR: 0.1,
  CAMERA_FAR: 5000,

  // Renderer
  MAX_PIXEL_RATIO: 2,
  RENDER_ANTIALIAS: true,
  CLEAR_COLOR: 0x0b0d12,

  // Shadows
  // Prefer VSM for smooth results (WebGL2-friendly).
  SHADOW_MAP_TYPE: THREE.VSMShadowMap,
  // Base shadow map size; specific resolution can be overridden per-light.
  SHADOW_MAP_WIDTH: 2048,
  SHADOW_MAP_HEIGHT: 2048,

  // Tone mapping
  // ACES Filmic (Three's built-in).
  TONE_MAPPING: THREE.ACESFilmicToneMapping,
  TONE_MAPPING_EXPOSURE: 1.0
};

