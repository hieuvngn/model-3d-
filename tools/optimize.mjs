import fs from 'node:fs';
import path from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import {
  dedup,
  flatten,
  join,
  meshopt,
  prune,
  resample,
  reorder,
  textureCompress,
} from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';
import { REPO_DIR } from './lib/models.mjs';
import { bakeFixtures } from './fixtures.mjs';

const RAW = path.join(REPO_DIR, 'assets/raw');
const OUT = path.join(REPO_DIR, 'assets/optimized');
fs.mkdirSync(OUT, { recursive: true });

const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
await MeshoptEncoder.ready;

function docStats(doc) {
  const root = doc.getRoot();
  const meshes = root.listMeshes();
  const prims = meshes.flatMap((m) => m.listPrimitives());
  const animations = root.listAnimations();
  let triangles = 0;
  let vertices = 0;
  for (const p of prims) {
    const pos = p.getAttribute('POSITION');
    if (pos) vertices += pos.getCount();
    const indices = p.getIndices();
    if (indices) triangles += indices.getCount() / 3;
    else if (pos) triangles += pos.getCount() / 3;
  }
  let drawCalls = 0;
  let renderTriangles = 0;
  for (const scene of root.listScenes()) {
    scene.traverse((node) => {
      const mesh = node.getMesh();
      if (!mesh) return;
      drawCalls += mesh.listPrimitives().length;
      for (const p of mesh.listPrimitives()) {
        const pos = p.getAttribute('POSITION');
        const indices = p.getIndices();
        if (indices) renderTriangles += indices.getCount() / 3;
        else if (pos) renderTriangles += pos.getCount() / 3;
      }
    });
  }
  return {
    nodes: root.listNodes().length,
    meshes: meshes.length,
    drawCalls,
    renderTriangles: Math.round(renderTriangles),
    triangles: Math.round(triangles),
    vertices,
    materials: root.listMaterials().length,
    textures: root.listTextures().length,
    animationChannels: animations.reduce((n, a) => n + a.listChannels().length, 0),
    animations: animations.length,
    extensions: doc.getRoot().listExtensionsUsed().map((e) => e.extensionName),
  };
}

const results = [];
for (const fixture of bakeFixtures) {
  const base = fixture.id.replaceAll('/', '__');
  const src = path.join(RAW, `${base}.glb`);
  const dest = path.join(OUT, `${base}.glb`);
  if (!fs.existsSync(src)) continue;

  const beforeBytes = fs.statSync(src).size;
  const doc = await io.read(src);
  const before = docStats(doc);
  const started = performance.now();

  await doc.transform(
    dedup(),
    prune(),
    flatten(),
    join({ keepNamed: true, cleanup: true }),
    resample({ tolerance: 1e-4 }),
    textureCompress({ encoder: sharp, targetFormat: 'webp', quality: 82, effort: 4 }),
    meshopt({ encoder: MeshoptEncoder, level: 'high' }),
    reorder({ encoder: MeshoptEncoder }),
    prune(),
  );

  await io.write(dest, doc);
  const afterBytes = fs.statSync(dest).size;
  const after = docStats(doc);
  const row = {
    id: fixture.id,
    category: fixture.category,
    beforeBytes,
    afterBytes,
    savedPct: Number((100 * (1 - afterBytes / beforeBytes)).toFixed(1)),
    before,
    after,
    drawCallReduction: before.drawCalls - after.drawCalls,
    optimizeMs: Number((performance.now() - started).toFixed(0)),
  };
  results.push(row);
  console.log(
    `${fixture.id.padEnd(22)} ${String(beforeBytes).padStart(7)} -> ${String(afterBytes).padStart(6)} B (${String(row.savedPct).padStart(5)}%)  draws ${String(before.drawCalls).padStart(3)} -> ${String(after.drawCalls).padStart(2)}  mats ${before.materials} -> ${after.materials}  [${after.extensions.join(',')}]`,
  );
}

fs.writeFileSync(path.join(REPO_DIR, 'reports/optimize.json'), JSON.stringify({ generatedAt: new Date().toISOString(), assets: results }, null, 2));
console.log('\nWrote optimized GLBs to assets/optimized and reports/optimize.json');
