import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { REPO_DIR } from './lib/models.mjs';
import { bakeFixtures } from './fixtures.mjs';
import { bakeAnimation, collapseStaticGeometry, exportGLB, prepareFixture } from './lib/bake.mjs';

const OUT = path.join(REPO_DIR, 'assets/raw');
fs.mkdirSync(OUT, { recursive: true });

const results = [];
for (const fixture of bakeFixtures) {
  const started = performance.now();
  const { root, frames, sourceStats, stats, removed } = prepareFixture(fixture);
  let anim = { clip: null, trackNodes: 0, keys: 0, tracks: 0 };
  if (fixture.category === 'animated') {
    anim = bakeAnimation(root, frames, {
      duration: fixture.duration,
      sampleHz: fixture.sampleHz ?? 30,
      name: 'Idle',
    });
  }
  const animatedNodes = new Set();
  if (anim.clip) {
    for (const track of anim.clip.tracks) {
      const name = track.name.split('.')[0];
      const node = root.getObjectByName(name);
      if (node) animatedNodes.add(node);
    }
  }
  const collapse = collapseStaticGeometry(root, animatedNodes);
  if (anim.clip) {
    // Keep only nodes referenced by animation channels named; everything else
    // is merged by material and must not be protected from joining.
    const keep = new Set([...animatedNodes].map((n) => n.name));
    root.traverse((o) => {
      if (!keep.has(o.name)) o.name = '';
    });
  }
  const glb = await exportGLB(root, {
    name: fixture.id,
    animations: anim.clip ? [anim.clip] : [],
  });
  const dest = path.join(OUT, fixture.id.replaceAll('/', '__') + '.glb');
  fs.writeFileSync(dest, glb);
  const meta = {
    id: fixture.id,
    source: fixture.file,
    category: fixture.category,
    sourceStats: {
      nodes: sourceStats.nodes,
      meshes: sourceStats.meshes,
      drawCalls: sourceStats.drawCalls,
      triangles: sourceStats.triangles,
      materials: sourceStats.materials,
      textures: sourceStats.textures,
      sprites: sourceStats.sprites,
      lights: sourceStats.lights,
      instancedMeshes: sourceStats.instancedMeshes,
      frames: frames.length,
    },
    exportedStats: {
      nodes: stats.nodes,
      meshes: stats.meshes,
      drawCalls: stats.drawCalls,
      triangles: stats.triangles,
      materials: stats.materials,
      textures: stats.textures,
    },
    removed,
    collapse,
    animation: anim.clip
      ? { name: anim.clip.name, duration: Number(anim.clip.duration.toFixed(5)), tracks: anim.tracks, animatedNodes: anim.trackNodes, keys: anim.keys }
      : null,
    glbBytes: glb.length,
    sha256: crypto.createHash('sha256').update(glb).digest('hex'),
    bakeMs: Number((performance.now() - started).toFixed(1)),
  };
  fs.writeFileSync(dest.replace(/\.glb$/, '.meta.json'), JSON.stringify(meta, null, 2));
  results.push(meta);
  console.log(
    `baked ${fixture.id.padEnd(22)} ${String(glb.length).padStart(7)} B  ${String(stats.meshes).padStart(3)} meshes  ${String(stats.materials).padStart(3)} mats  ${anim.clip ? `${anim.tracks} tracks @ ${anim.clip.duration.toFixed(2)}s` : 'static'}`,
  );
}

fs.writeFileSync(path.join(REPO_DIR, 'reports/bake.json'), JSON.stringify({ generatedAt: new Date().toISOString(), assets: results }, null, 2));
console.log(`\nWrote ${results.length} GLBs to assets/raw and reports/bake.json`);
