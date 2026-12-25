import test from 'node:test';
import assert from 'node:assert/strict';
import '../../tools/lib/env.mjs';
import { installBrowserShims, serveAssets } from './helpers.mjs';
import { AssetManager, AssetLoadError } from '../src/asset-manager.js';
import { Manifest } from '../src/manifest.js';

installBrowserShims();

async function manager(origin, options = {}) {
  return AssetManager.fromManifestUrl(`${origin}/assets/manifest.json`, {
    baseUrl: `${origin}/assets`,
    retryDelay: 5,
    ...options,
  });
}

test('loads once, clones per acquire, and reference-counts disposal', async () => {
  const server = await serveAssets();
  try {
    const am = await manager(server.origin);
    const [a, b] = await Promise.all([am.acquire('env/table-set'), am.acquire('env/table-set')]);
    assert.notEqual(a.object, b.object);
    assert.equal(am.refCount('env/table-set'), 2);
    assert.equal(server.counts.get('/assets/v1/env-table-set.2e5b66a3.glb'), 1, 'one network request');

    const entry = am.cache.get('env/table-set');
    let disposed = 0;
    entry.scene.traverse((o) => {
      if (o.geometry) {
        const original = o.geometry.dispose.bind(o.geometry);
        o.geometry.dispose = () => {
          disposed++;
          original();
        };
      }
    });

    assert.equal(am.release('env/table-set'), 1);
    assert.equal(am.has('env/table-set'), true);
    assert.equal(disposed, 0);
    assert.equal(am.release('env/table-set'), 0);
    assert.equal(am.has('env/table-set'), false);
    assert.ok(disposed > 0, 'geometry disposed after last reference');
  } finally {
    await server.close();
  }
});

test('preload caches without pinning and animations stay available', async () => {
  const server = await serveAssets();
  try {
    const am = await manager(server.origin);
    await am.preload(['env/flower-pot']);
    assert.equal(am.refCount('env/flower-pot'), 0);
    assert.equal(am.has('env/flower-pot'), true);
    am.release('env/flower-pot');
    assert.equal(am.has('env/flower-pot'), false, 'plain cache entry is disposable');
    const acquired = await am.acquire('env/flower-pot');
    assert.equal(acquired.animations.length, 1);
    assert.ok(Math.abs(acquired.animations[0].duration - 5.71199) < 0.001);
    am.release('env/flower-pot');
  } finally {
    await server.close();
  }
});

test('pins keep shared assets alive across level switches', async () => {
  const server = await serveAssets();
  try {
    const am = await manager(server.origin);
    await am.pin(['env/trash-bin']);
    const { object } = await am.acquire('env/trash-bin');
    am.release('env/trash-bin');
    assert.equal(am.has('env/trash-bin'), true);
    assert.equal(am.pins('env/trash-bin'), 1);
    am.unpin(['env/trash-bin']);
    assert.equal(am.has('env/trash-bin'), false);
  } finally {
    await server.close();
  }
});

test('retries transient failures and reports progress', async () => {
  const server = await serveAssets({ failFirst: { 'env-table-set': 1 } });
  try {
    const events = [];
    const am = await manager(server.origin, { retries: 2 });
    await am.load('env/table-set', { onProgress: (event) => events.push(event) });
    assert.equal(server.counts.get('/assets/v1/env-table-set.2e5b66a3.glb'), 2);
    assert.ok(events.some((event) => event.ratio === 1));
    assert.equal(am.stats.failures, 0);
  } finally {
    await server.close();
  }
});

test('surfaces a typed error after retries are exhausted', async () => {
  const server = await serveAssets({ failAlways: ['env-stool-stack'] });
  try {
    const am = await manager(server.origin, { retries: 1 });
    await assert.rejects(am.load('env/stool-stack'), (error) => {
      assert.ok(error instanceof AssetLoadError);
      assert.equal(error.assetId, 'env/stool-stack');
      assert.equal(error.attempts, 2);
      return true;
    });
    assert.equal(am.stats.failures, 1);
  } finally {
    await server.close();
  }
});

test('rejects unknown assets before any request', async () => {
  const server = await serveAssets();
  try {
    const am = await manager(server.origin);
    await assert.rejects(am.load('nope/nope'), /Unknown asset/);
  } finally {
    await server.close();
  }
});

test('disposes materials and textures when the last instance is released', async () => {
  const server = await serveAssets();
  try {
    const am = await manager(server.origin);
    const { object } = await am.acquire('env/awning-stripe');
    assert.ok(object);
    const entry = am.cache.get('env/awning-stripe');
    const materials = new Set();
    const textures = new Set();
    entry.scene.traverse((o) => {
      if (!o.material) return;
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        materials.add(m);
        for (const key of ['map', 'emissiveMap', 'normalMap']) if (m[key]) textures.add(m[key]);
      }
    });
    assert.ok(textures.size >= 1, 'awning has canvas textures');
    let materialDisposals = 0;
    let textureDisposals = 0;
    for (const m of materials) {
      const original = m.dispose.bind(m);
      m.dispose = () => {
        materialDisposals++;
        original();
      };
    }
    for (const t of textures) {
      const original = t.dispose.bind(t);
      t.dispose = () => {
        textureDisposals++;
        original();
      };
    }
    am.release('env/awning-stripe');
    assert.equal(am.has('env/awning-stripe'), false);
    assert.equal(materialDisposals, materials.size);
    assert.equal(textureDisposals, textures.size);
  } finally {
    await server.close();
  }
});
