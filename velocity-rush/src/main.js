/**
 * velocity-rush/src/main.js
 * Vite entrypoint (vanilla JS, ES modules). Bootstraps the Game.
 */

import { Game } from './core/Game.js';
import './styles/main.css';


// Main bootstrap (no UI, no gameplay). Creates renderer + scene + camera and starts render loop.
const game = new Game({
  canvas: document.querySelector('canvas')
});

game.start();

