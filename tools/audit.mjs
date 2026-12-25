import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { MODEL_DIR, REPO_DIR, buildFixture, collectStats } from './lib/models.mjs';
import { auditFixtures } from './fixtures.mjs';

const features = [
  ['onFrame', /\bonFrame\s*\(/g],
  ['instancing', /new\s+T\.InstancedMesh\s*\(/g],
  ['canvas', /\bdocument\./g],
  ['shader', /onBeforeCompile|new\s+T\.ShaderMaterial/g],
  ['lights', /new\s+T\.(PointLight|SpotLight|DirectionalLight|HemisphereLight)\s*\(/g],
  ['sprites', /new\s+T\.Sprite\s*\(/g],
  ['textures', /new\s+T\.(CanvasTexture|Texture)\s*\(/g],
  ['lines', /new\s+T\.Line\s*\(/g],
];

function analyzeSource(file) {
  const text = fs.readFileSync(path.join(MODEL_DIR, file), 'utf8');
  const counts = {};
  for (const [name, re] of features) counts[name] = (text.match(re) || []).length;
  return {
    bytes: Buffer.byteLength(text),
    lines: text.split('\n').length,
    features: counts,
    usesRandom: /\brnd\s*\(|\brange\s*\(|\bpick\s*\(/.test(text),
    mutatesMaterialInFrame: /onFrame\s*\((?:(?!\}\);).)*\.(material|opacity|intensity|emissive)/s.test(text),
  };
}

function cleanHeap() {
  if (global.gc) {
    global.gc();
    global.gc();
  }
  return process.memoryUsage().heapUsed;
}

const results = [];
for (const fixture of auditFixtures) {
  const source = analyzeSource(fixture.file);
  const before = cleanHeap();
  const started = performance.now();
  let stats = null;
  let error = null;
  try {
    const { root, frames } = buildFixture(fixture);
    stats = collectStats(root);
    stats.frames = frames.length;
    stats.materialTypes = [...stats.materialsSet].map((m) => m.type).sort();
  } catch (e) {
    error = e.stack || String(e);
  }
  const elapsedMs = performance.now() - started;
  const after = cleanHeap();
  results.push({
    id: fixture.id,
    file: fixture.file,
    source,
    runtime: stats
      ? {
          nodes: stats.nodes,
          meshes: stats.meshes,
          drawCalls: stats.drawCalls,
          triangles: stats.triangles,
          vertices: stats.vertices,
          materials: stats.materials,
          textures: stats.textures,
          lights: stats.lights,
          sprites: stats.sprites,
          instancedMeshes: stats.instancedMeshes,
          instances: stats.instances,
          frames: stats.frames,
          materialTypes: stats.materialTypes,
          buildMs: Number(elapsedMs.toFixed(2)),
          heapKB: Math.max(0, Math.round((after - before) / 1024)),
        }
      : { buildMs: Number(elapsedMs.toFixed(2)), heapKB: Math.max(0, Math.round((after - before) / 1024)) },
    error,
  });
  const label = error ? 'ERR ' : 'ok  ';
  console.log(
    `${label}${fixture.id.padEnd(28)} ${stats ? `${String(stats.drawCalls).padStart(4)} draws ${String(stats.triangles).padStart(7)} tris ${String(stats.frames).padStart(2)} frames ${String(elapsedMs.toFixed(1)).padStart(6)}ms` : error?.split('\n')[0]}`,
  );
}

const ok = results.filter((r) => !r.error);
const totals = ok.reduce(
  (a, r) => {
    a.drawCalls += r.runtime.drawCalls;
    a.triangles += r.runtime.triangles;
    a.materials += r.runtime.materials;
    a.textures += r.runtime.textures;
    a.frames += r.runtime.frames;
    a.heapKB += r.runtime.heapKB;
    return a;
  },
  { drawCalls: 0, triangles: 0, materials: 0, textures: 0, frames: 0, heapKB: 0 },
);

const report = {
  generatedAt: new Date().toISOString(),
  modelFiles: fs.readdirSync(MODEL_DIR).filter((f) => f.endsWith('.js')).length,
  sourceBytes: fs.readdirSync(MODEL_DIR).filter((f) => f.endsWith('.js')).reduce((n, f) => n + fs.statSync(path.join(MODEL_DIR, f)).size, 0),
  fixtures: auditFixtures.length,
  ok: ok.length,
  failed: results.length - ok.length,
  totals,
  results,
};

fs.mkdirSync(path.join(REPO_DIR, 'reports'), { recursive: true });
fs.writeFileSync(path.join(REPO_DIR, 'reports/audit.json'), JSON.stringify(report, null, 2));

const md = [];
md.push('# Model audit — procedural Three.js library');
md.push('');
md.push(`Generated: ${report.generatedAt}`);
md.push('');
md.push(`- Model files: **${report.modelFiles}** (${(report.sourceBytes / 1024).toFixed(1)} KiB JS, uncompressed)`);
md.push(`- Fixtures exercised: **${report.fixtures}** (${report.ok} ok, ${report.failed} failed)`);
md.push(`- Total draw calls: **${totals.drawCalls}**, triangles: **${totals.triangles.toLocaleString()}**`);
md.push(`- Materials: **${totals.materials}**, textures: **${totals.textures}**, onFrame callbacks: **${totals.frames}**`);
md.push('');
md.push('| Fixture | File | Draws | Triangles | Mats | Tex | onFrame | Instanced | Lights | Sprites | Build ms | Heap KB |');
md.push('|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|');
for (const r of results) {
  const s = r.runtime;
  md.push(
    `| ${r.id} | ${r.file} | ${s.drawCalls ?? '-'} | ${s.triangles?.toLocaleString() ?? '-'} | ${s.materials ?? '-'} | ${s.textures ?? '-'} | ${s.frames ?? '-'} | ${s.instances ?? 0} | ${s.lights ?? 0} | ${s.sprites ?? 0} | ${s.buildMs} | ${s.heapKB} |`,
  );
}
md.push('');
md.push('## Source feature matrix');
md.push('');
md.push('| File | Bytes | onFrame | Instanced | Canvas | Shader | Lights | Sprites | Textures | RNG |');
md.push('|---|---:|---:|---:|---:|---:|---:|---:|---:|:--:|');
const byFile = new Map();
for (const r of results) {
  if (!byFile.has(r.file)) byFile.set(r.file, r.source);
}
for (const [file, s] of [...byFile.entries()].sort()) {
  md.push(
    `| ${file} | ${s.bytes} | ${s.features.onFrame} | ${s.features.instancing} | ${s.features.canvas} | ${s.features.shader} | ${s.features.lights} | ${s.features.sprites} | ${s.features.textures} | ${s.usesRandom ? 'yes' : 'no'} |`,
  );
}
md.push('');
md.push('## Methodology');
md.push('');
md.push('Runtime columns are measured by loading every model through `PM.createKit()` in Node');
md.push('with a headless canvas shim, invoking one representative fixture per model family.');
md.push('`Draws` is the number of Mesh instances before merging; triangles account for');
md.push('`InstancedMesh.count`. Heap is a GC-adjusted delta, excluding the shared THREE module.');
fs.writeFileSync(path.join(REPO_DIR, 'reports/audit.md'), md.join('\n'));

console.log(`\nWrote reports/audit.json and reports/audit.md (${ok.length}/${results.length} fixtures)`);
