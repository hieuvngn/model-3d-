import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { REPO_DIR, buildFixture, collectStats } from './lib/models.mjs';
import { prepareFixture } from './lib/bake.mjs';
import { bakeFixtures } from './fixtures.mjs';
import { loadGLB, sceneStats } from './lib/load-glb.mjs';

const mode = process.argv[2];
const id = process.argv[3];
const fixture = bakeFixtures.find((f) => f.id === id);
if (!fixture) throw new Error(`Unknown fixture ${id}`);
const glbPath = path.join(REPO_DIR, 'assets/optimized', `${id.replaceAll('/', '__')}.glb`);
if (mode === 'glb' && !fs.existsSync(glbPath)) throw new Error(`Missing ${glbPath}`);

const clean = () => {
  if (global.gc) {
    global.gc();
    global.gc();
  }
  return process.memoryUsage().heapUsed;
};

function geometryBytes(root) {
  let bytes = 0;
  const seen = new Set();
  root.traverse((o) => {
    if (!o.isMesh || !o.geometry) return;
    if (seen.has(o.geometry)) return;
    seen.add(o.geometry);
    for (const attr of Object.values(o.geometry.attributes)) bytes += attr.array?.byteLength ?? 0;
    if (o.geometry.index) bytes += o.geometry.index.array?.byteLength ?? 0;
  });
  return bytes;
}

const before = clean();
const t0 = performance.now();
let root;
let stat;
let bytes;
if (mode === 'source') {
  const { root: built } = prepareFixture(fixture);
  root = built;
  stat = collectStats(root);
  bytes = geometryBytes(root);
} else {
  const gltf = await loadGLB(glbPath);
  root = gltf.scene;
  stat = sceneStats(root);
  bytes = geometryBytes(root);
}
const elapsed = performance.now() - t0;
const after = clean();
console.log(
  JSON.stringify({
    mode,
    id,
    ms: Number(elapsed.toFixed(2)),
    heapKB: Math.max(0, Math.round((after - before) / 1024)),
    geometryKB: Number((bytes / 1024).toFixed(1)),
    drawCalls: stat.meshes,
    triangles: stat.triangles,
    materials: stat.materials,
    textures: stat.textures,
  }),
);
