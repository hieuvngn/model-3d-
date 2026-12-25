import * as THREE from 'three';
import { getGame } from '../../catalog.js';

export const meta = getGame('night-market');

// Placement is game logic. Asset URLs never appear here: `manifest.games` owns
// the shared/level asset lists and `engine.spawn` takes manifest ids.
const LEVELS = {
  'stall-row': {
    placements: [
      { id: 'env/awning-stripe', position: [0, 0, -1.6], rotation: [0, 0, 0] },
      { id: 'env/table-set', position: [-2.8, 0, 0.9], rotation: [0, 0.25, 0] },
      { id: 'env/table-set', position: [2.7, 0, 0.8], rotation: [0, -0.3, 0] },
      { id: 'env/stool-stack', position: [2.4, 0, -1.1], rotation: [0, 0.4, 0] },
      { id: 'env/trash-bin', position: [-4.1, 0, -0.4], rotation: [0, 0.15, 0] },
      { id: 'env/trash-bin', position: [4.2, 0, -0.3], rotation: [0, -0.2, 0] },
      { id: 'env/flower-pot', position: [-1.3, 0, 0.1], rotation: [0, 0, 0] },
      { id: 'env/flower-pot', position: [1.5, 0, 0.2], rotation: [0, 1.2, 0] },
      { id: 'env/flower-pot', position: [3.4, 0, 1.9], rotation: [0, 2.1, 0] },
    ],
  },
  courtyard: {
    placements: [
      { id: 'env/table-set', position: [0, 0, 0], rotation: [0, 0.2, 0] },
      { id: 'env/trash-bin', position: [-2.4, 0, -1.4], rotation: [0, 0.4, 0] },
      { id: 'env/flower-pot', position: [2.2, 0, -1.2], rotation: [0, 0, 0] },
      { id: 'env/flower-pot', position: [-2.1, 0, 2.1], rotation: [0, 1.1, 0] },
      { id: 'env/flower-pot', position: [2.4, 0, 1.9], rotation: [0, 2.2, 0] },
    ],
  },
};

function buildGround() {
  const group = new THREE.Group();
  const earth = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 20),
    new THREE.MeshStandardMaterial({ color: 0x3b4b47, roughness: 0.98, metalness: 0 }),
  );
  earth.rotation.x = -Math.PI / 2;
  earth.receiveShadow = true;
  group.add(earth);

  const pathMat = new THREE.MeshStandardMaterial({ color: 0x5a6157, roughness: 0.95 });
  for (const [x, z, w, d] of [
    [0, 1.8, 12, 1.5],
    [-2.8, 0.9, 4.6, 3.2],
    [2.7, 0.8, 4.6, 3.2],
  ]) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, d), pathMat);
    slab.position.set(x, 0.015, z);
    slab.receiveShadow = true;
    group.add(slab);
  }
  return group;
}

export async function createGame({ engine, levelId = 'stall-row' }) {
  const manifest = engine.assets.manifest;
  let current = LEVELS[levelId] ? levelId : Object.keys(LEVELS)[0];
  let ground = null;
  const shared = manifest.sharedAssets('night-market');
  await engine.assets.pin(shared);

  async function mount(id) {
    if (ground) {
      ground.removeFromParent();
      engine.scene.remove(ground);
      ground.traverse((o) => {
        o.geometry?.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
      });
      ground = null;
    }
    engine.clear();
    const config = LEVELS[id];
    const levelAssets = manifest.levelAssets('night-market', id);
    const declared = manifest.assetsForLevel('night-market', id);
    const missing = config.placements.filter((p) => !declared.includes(p.id));
    if (missing.length) console.warn('[night-market] placements missing from manifest:', missing);
    // Shared assets first, then the level-specific payload.
    await engine.preload(shared);
    await engine.preload(levelAssets);
    ground = buildGround();
    engine.scene.add(ground);
    for (const placement of config.placements) {
      await engine.spawn(placement.id, placement);
    }
    current = id;
  }

  await mount(current);

  return {
    get levelId() {
      return current;
    },
    levels: Object.keys(LEVELS),
    async setLevel(id) {
      if (!LEVELS[id] || id === current) return;
      await mount(id);
    },
    update() {},
    dispose() {
      engine.clear();
      if (ground) {
        engine.scene.remove(ground);
        ground.traverse((o) => {
          o.geometry?.dispose();
          if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
        });
      }
      ground = null;
      engine.assets.unpin(shared);
    },
  };
}
