import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Manifest, ManifestError, validateManifest } from '../src/manifest.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(fs.readFileSync(path.resolve(HERE, '../../assets/manifest.json'), 'utf8'));

test('manifest resolves CDN-relative URLs and cache-busts by content hash', () => {
  const manifest = new Manifest(data, { baseUrl: 'https://cdn.example.test/wenji' });
  const url = manifest.urlFor('env/table-set');
  assert.match(url, /^https:\/\/cdn\.example\.test\/wenji\/v1\/env-table-set\.[a-f0-9]{8}\.glb\?v=[a-f0-9]{12}$/);
  assert.equal(manifest.urlFor('env/table-set', { cacheBust: false }).includes('?v='), false);
});

test('shared + level assets are composed without duplication', () => {
  const manifest = new Manifest(data, { baseUrl: '/assets' });
  const shared = manifest.sharedAssets('night-market');
  const level = manifest.levelAssets('night-market', 'stall-row');
  assert.ok(shared.includes('env/table-set'));
  assert.deepEqual(level, ['env/awning-stripe']);
  const all = manifest.assetsForLevel('night-market', 'stall-row');
  assert.equal(all.length, new Set(all).size);
  assert.ok(all.includes('env/awning-stripe'));
});

test('invalid manifests and unknown ids fail loudly', () => {
  assert.throws(() => validateManifest({ schemaVersion: 2, assets: {} }), ManifestError);
  const manifest = new Manifest(data, { baseUrl: '/assets' });
  assert.throws(() => manifest.asset('missing/asset'), /Unknown asset/);
  assert.throws(() => manifest.levelAssets('night-market', 'missing'), /Unknown level/);
});

test('game logic only ever uses asset ids, never hostnames', () => {
  for (const asset of Object.values(data.assets)) {
    assert.equal(/^https?:\/\//.test(asset.url), false);
  }
});
