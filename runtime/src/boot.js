import { AssetManager } from './asset-manager.js';
import { GameEngine } from './engine.js';
import { loadGame } from './games/registry.js';

/**
 * Single entry point imported by the Next.js play route *after* the user picks
 * a game. Nothing here is referenced by the launcher route.
 */
export async function startGame({
  canvas,
  gameId,
  levelId,
  manifestUrl = '/assets/manifest.json',
  assetBaseUrl,
  onProgress,
  onReady,
  onError,
} = {}) {
  const assets = await AssetManager.fromManifestUrl(manifestUrl, {
    baseUrl: assetBaseUrl,
    onProgress,
  });
  const engine = new GameEngine({ canvas, assets });
  try {
    const module = await loadGame(gameId);
    const game = await module.createGame({ engine, levelId });
    engine.start({ update: game.update });
    onReady?.({ engine, game });
    return {
      engine,
      game,
      assets,
      stats: () => engine.stats,
      stop() {
        game.dispose?.();
        engine.dispose();
      },
    };
  } catch (error) {
    engine.dispose();
    onError?.(error);
    throw error;
  }
}
