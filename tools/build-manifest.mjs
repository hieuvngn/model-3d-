import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { REPO_DIR } from './lib/models.mjs';
import { bakeFixtures } from './fixtures.mjs';
import { games } from './game-manifest.config.mjs';

const OPTIMIZED = path.join(REPO_DIR, 'assets/optimized');
const ASSET_VERSION_DIR = 'v1';
const baseUrl = process.env.ASSET_PUBLIC_BASE_URL || '/assets';
const publicDirs = [
  path.join(REPO_DIR, 'assets/cdn'),
  path.join(REPO_DIR, 'apps/launcher-demo/public/assets'),
];

const optimizeReport = JSON.parse(fs.readFileSync(path.join(REPO_DIR, 'reports/optimize.json'), 'utf8'));
const bakeReport = JSON.parse(fs.readFileSync(path.join(REPO_DIR, 'reports/bake.json'), 'utf8'));
const bakeById = new Map(bakeReport.assets.map((a) => [a.id, a]));

const assets = {};
const copies = [];
const versionHasher = crypto.createHash('sha256');
for (const fixture of bakeFixtures) {
  const file = path.join(OPTIMIZED, `${fixture.id.replaceAll('/', '__')}.glb`);
  if (!fs.existsSync(file)) continue;
  const buffer = fs.readFileSync(file);
  const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
  const slug = fixture.id.replaceAll('/', '-');
  const url = `${ASSET_VERSION_DIR}/${slug}.${sha256.slice(0, 8)}.glb`;
  const baked = bakeById.get(fixture.id);
  const optimized = optimizeReport.assets.find((a) => a.id === fixture.id);
  assets[fixture.id] = {
    url,
    bytes: buffer.length,
    sha256,
    category: fixture.category,
    source: fixture.file,
    animations: baked?.animation
      ? [{ name: baked.animation.name, duration: baked.animation.duration, tracks: baked.animation.tracks }]
      : [],
    stats: optimized
      ? {
          drawCalls: optimized.after.drawCalls,
          triangles: optimized.after.renderTriangles,
          materials: optimized.after.materials,
          textures: optimized.after.textures,
        }
      : undefined,
  };
  copies.push({ buffer, url });
  versionHasher.update(sha256);
}

const manifest = {
  schemaVersion: 1,
  version: `${ASSET_VERSION_DIR}-${versionHasher.digest('hex').slice(0, 10)}`,
  generatedAt: new Date().toISOString(),
  baseUrl,
  assets,
  games: Object.fromEntries(
    Object.entries(games).map(([id, game]) => [
      id,
      {
        title: game.title,
        shared: game.shared,
        levels: Object.fromEntries(
          Object.entries(game.levels).map(([levelId, extra]) => [levelId, { assets: extra }]),
        ),
      },
    ]),
  ),
};

for (const dir of publicDirs) {
  fs.mkdirSync(path.join(dir, ASSET_VERSION_DIR), { recursive: true });
  for (const { buffer, url } of copies) {
    const dest = path.join(dir, url);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, buffer);
  }
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(manifest, null, 2));
}

fs.writeFileSync(path.join(REPO_DIR, 'assets/manifest.json'), JSON.stringify(manifest, null, 2));
console.log(`manifest v=${manifest.version} baseUrl=${baseUrl}`);
console.log(`assets=${Object.keys(assets).length} games=${Object.keys(manifest.games).length}`);
for (const [id, asset] of Object.entries(assets)) console.log(`  ${id.padEnd(24)} ${String(asset.bytes).padStart(6)} B  ${asset.url}`);
