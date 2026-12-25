import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { REPO_DIR, buildFixture, collectStats } from './lib/models.mjs';
import { prepareFixture, bakeAnimation } from './lib/bake.mjs';
import { bakeFixtures } from './fixtures.mjs';
import { loadGLB, meshBounds, sceneStats } from './lib/load-glb.mjs';

const results = [];
for (const fixture of bakeFixtures) {
  const { root, frames } = prepareFixture(fixture);
  const sourceStats = collectStats(root);
  const sourceBounds = meshBounds(root);
  const sourceColors = new Set([...sourceStats.materialsSet].map((m) => m.color?.getHexString()));
  const sourceMats = [...sourceStats.materialsSet].map((m) => ({
    type: m.type,
    color: m.color?.getHexString(),
    emissive: m.emissive?.getHexString(),
    transparent: m.transparent,
    opacity: m.opacity,
    vertexColors: m.vertexColors,
    side: m.side,
  }));

  let anim = null;
  if (fixture.category === 'animated') {
    anim = bakeAnimation(root, frames, { duration: fixture.duration, sampleHz: fixture.sampleHz ?? 30 });
  }
  // Source is sampled at t=1.7 for the animation comparison below.
  let sourceAtT = null;
  if (anim?.clip) {
    for (const fn of frames) fn(1.7);
    root.updateMatrixWorld(true);
    sourceAtT = new Map();
    root.traverse((o) => {
      if (o.name) sourceAtT.set(o.name, {
        p: o.position.toArray(),
        q: o.quaternion.toArray(),
        s: o.scale.toArray(),
      });
    });
  }

  const glbPath = path.join(REPO_DIR, 'assets/optimized', `${fixture.id.replaceAll('/', '__')}.glb`);
  const gltf = await loadGLB(glbPath);
  const glbStats = sceneStats(gltf.scene);
  const glbBounds = meshBounds(gltf.scene);
  const glbColors = new Set([...glbStats.materialSet].map((m) => m.color?.getHexString()));

  const bounds = {
    minDelta: sourceBounds.min.toArray().map((v, i) => Number(Math.abs(v - glbBounds.min.toArray()[i]).toFixed(5))),
    maxDelta: sourceBounds.max.toArray().map((v, i) => Number(Math.abs(v - glbBounds.max.toArray()[i]).toFixed(5))),
  };

  let animationCheck = null;
  if (anim?.clip) {
    const clip = gltf.animations[0];
    const mixer = new THREE.AnimationMixer(gltf.scene);
    mixer.clipAction(clip).play();
    mixer.setTime(1.7);
    gltf.scene.updateMatrixWorld(true);
    let maxTransformDelta = 0;
    const missing = [];
    for (const track of clip.tracks) {
      const name = track.name.split('.')[0];
      const glbNode = gltf.scene.getObjectByName(name);
      const src = sourceAtT.get(name);
      if (!glbNode || !src) {
        missing.push(name);
        continue;
      }
      maxTransformDelta = Math.max(
        maxTransformDelta,
        ...glbNode.position.toArray().map((v, i) => Math.abs(v - src.p[i])),
        ...glbNode.quaternion.toArray().map((v, i) => Math.abs(v - src.q[i])),
      );
    }
    animationCheck = {
      durationDelta: Math.abs(clip.duration - anim.clip.duration),
      tracks: clip.tracks.length,
      expectedTracks: anim.clip.tracks.length,
      maxTransformDelta: Number(maxTransformDelta.toFixed(6)),
      missing,
    };
  }

  const ok =
    sourceStats.triangles === glbStats.triangles &&
    bounds.minDelta.every((d) => d < 0.02) &&
    bounds.maxDelta.every((d) => d < 0.02) &&
    (!animationCheck ||
      (animationCheck.tracks === animationCheck.expectedTracks &&
        animationCheck.durationDelta < 1e-3 &&
        animationCheck.maxTransformDelta < 1e-3 &&
        animationCheck.missing.length === 0));

  const row = {
    id: fixture.id,
    ok,
    source: { triangles: sourceStats.triangles, meshes: sourceStats.meshes, materials: sourceStats.materials, textures: sourceStats.textures, colors: [...sourceColors] },
    glb: { triangles: glbStats.triangles, meshes: glbStats.meshes, materials: glbStats.materials, textures: glbStats.textures, colors: [...glbColors] },
    bounds,
    animationCheck,
  };
  results.push(row);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${fixture.id.padEnd(22)} tris ${sourceStats.triangles}=${glbStats.triangles}  boundsΔ ${Math.max(...bounds.minDelta, ...bounds.maxDelta).toFixed(4)}${animationCheck ? `  animΔ ${animationCheck.maxTransformDelta}` : ''}`);
}

fs.writeFileSync(path.join(REPO_DIR, 'reports/verify.json'), JSON.stringify({ generatedAt: new Date().toISOString(), results }, null, 2));
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} assets passed`);
if (failed.length) process.exitCode = 1;
