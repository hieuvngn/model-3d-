import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { REPO_DIR } from './lib/models.mjs';
import { bakeFixtures } from './fixtures.mjs';

function run(mode, id) {
  const out = execFileSync(process.execPath, ['--expose-gc', path.join(import.meta.dirname, 'bench-one.mjs'), mode, id], {
    cwd: import.meta.dirname,
    encoding: 'utf8',
  });
  return JSON.parse(out.trim().split('\n').at(-1));
}

const rows = [];
for (const fixture of bakeFixtures) {
  const source = run('source', fixture.id);
  const glb = run('glb', fixture.id);
  const file = path.join(REPO_DIR, 'assets/optimized', `${fixture.id.replaceAll('/', '__')}.glb`);
  const buffer = fs.readFileSync(file);
  rows.push({
    id: fixture.id,
    category: fixture.category,
    source,
    glb,
    bytes: buffer.length,
    gzipBytes: zlib.gzipSync(buffer, { level: 9 }).length,
    brotliBytes: zlib.brotliCompressSync(buffer, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } }).length,
  });
  console.log(
    `${fixture.id.padEnd(22)} build ${String(source.ms).padStart(6)}ms → parse ${String(glb.ms).padStart(5)}ms  draws ${String(source.drawCalls).padStart(3)}→${String(glb.drawCalls).padStart(2)}  heap ${source.heapKB}→${glb.heapKB}KB  geo ${source.geometryKB}→${glb.geometryKB}KB  file ${buffer.length}B (gzip ${rows.at(-1).gzipBytes}B)`,
  );
}

const totals = rows.reduce(
  (acc, row) => {
    for (const key of ['ms', 'heapKB', 'geometryKB']) {
      acc.source[key] += row.source[key];
      acc.glb[key] += row.glb[key];
    }
    acc.source.drawCalls += row.source.drawCalls;
    acc.glb.drawCalls += row.glb.drawCalls;
    acc.source.triangles += row.source.triangles;
    acc.glb.triangles += row.glb.triangles;
    acc.source.materials += row.source.materials;
    acc.glb.materials += row.glb.materials;
    acc.bytes += row.bytes;
    acc.gzipBytes += row.gzipBytes;
    acc.brotliBytes += row.brotliBytes;
    return acc;
  },
  {
    source: { ms: 0, heapKB: 0, geometryKB: 0, drawCalls: 0, triangles: 0, materials: 0 },
    glb: { ms: 0, heapKB: 0, geometryKB: 0, drawCalls: 0, triangles: 0, materials: 0 },
    bytes: 0,
    gzipBytes: 0,
    brotliBytes: 0,
  },
);

const report = {
  generatedAt: new Date().toISOString(),
  method:
    'Each measurement runs in a fresh Node process with --expose-gc. Source: prepareFixture + build; GLB: fetch-equivalent local read + GLTFLoader.parseAsync (Meshopt decoding). Heap is GC-adjusted.',
  totals,
  rows,
};
fs.writeFileSync(path.join(REPO_DIR, 'reports/benchmark.json'), JSON.stringify(report, null, 2));

const md = [];
md.push('# Performance benchmark — procedural source vs optimized GLB');
md.push('');
md.push(`Generated: ${report.generatedAt}`);
md.push('');
md.push('| Asset | Source build | GLB parse | Draw calls | Triangles | Heap (source → GLB) | Geometry buffers | GLB size | gzip |');
md.push('|---|---:|---:|---:|---:|---:|---:|---:|---:|');
for (const r of rows) {
  md.push(
    `| ${r.id} | ${r.source.ms} ms | ${r.glb.ms} ms | ${r.source.drawCalls} → ${r.glb.drawCalls} | ${r.source.triangles} | ${r.source.heapKB} → ${r.glb.heapKB} KB | ${r.source.geometryKB} → ${r.glb.geometryKB} KB | ${r.bytes} B | ${r.gzipBytes} B |`,
  );
}
md.push(
  `| **Total (5)** | **${totals.source.ms.toFixed(1)} ms** | **${totals.glb.ms.toFixed(1)} ms** | **${totals.source.drawCalls} → ${totals.glb.drawCalls}** | ${totals.source.triangles} | **${totals.source.heapKB} → ${totals.glb.heapKB} KB** | **${totals.source.geometryKB.toFixed(1)} → ${totals.glb.geometryKB.toFixed(1)} KB** | **${totals.bytes} B** | **${totals.gzipBytes} B** |`,
);
md.push('');
md.push('## Notes');
md.push('');
md.push('- Source time is procedural scene construction without a network hop; GLB time includes Meshopt decode and Three.js parse.');
md.push('- Heap is a point-in-time delta after the scenario; it excludes the shared THREE module and the already-loaded model script library.');
md.push('- Geometry buffers are the unique attribute + index arrays of the resulting scene. Meshopt quantizes positions/normals to 16/8-bit, which is why this number drops.');
md.push('- WebP reduces transfer only. A GPU still decodes it to RGBA unless KTX2/GPU-compressed textures are used; the awning textures remain 128×128.');
md.push('- Draw calls are scene mesh counts, not GPU counter values. Merging static geometry is what reduces them.');
fs.writeFileSync(path.join(REPO_DIR, 'reports/performance.md'), md.join('\n'));
console.log(`\nTotal: source ${totals.source.ms.toFixed(1)}ms / ${totals.source.heapKB}KB / ${totals.source.drawCalls} draws → GLB ${totals.glb.ms.toFixed(1)}ms / ${totals.glb.heapKB}KB / ${totals.glb.drawCalls} draws, ${totals.bytes}B (gzip ${totals.gzipBytes}B)`);
