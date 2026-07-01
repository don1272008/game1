import { Game } from './runtime/Game/Game';

// Entry point: create and boot the engine foundation.
const appRoot = document.getElementById('app');
if (!appRoot) {
  throw new Error('Missing #app root element');
}

const game = new Game({
  domElement: appRoot
});

await game.start();

