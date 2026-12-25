// Static import specifiers are required for bundlers to create one chunk per
// game. The launcher never imports this file.
const LOADERS = {
  'night-market': () => import('./night-market/index.js'),
};

export function hasGame(id) {
  return Object.hasOwn(LOADERS, id);
}

export function loadGame(id) {
  const loader = LOADERS[id];
  if (!loader) return Promise.reject(new Error(`Unknown game module "${id}"`));
  return loader();
}
