import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { makeCanvas } from './env.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const MODEL_DIR = path.resolve(HERE, '../../models');
export const REPO_DIR = path.resolve(HERE, '../..');

const LOAD_ORDER = [
  'core.js',
  'person.js',
  'char-common.js',
  'flora.js',
  'house.js',
  'env-common.js',
];
const DEFERRED = new Set(['index.js']);

let loaded = false;
export function loadModels() {
  if (loaded) return globalThis.PM;
  const files = fs.readdirSync(MODEL_DIR).filter((f) => f.endsWith('.js'));
  const ordered = [
    ...LOAD_ORDER.filter((f) => files.includes(f)),
    ...files.filter((f) => !LOAD_ORDER.includes(f) && !DEFERRED.has(f)).sort(),
    ...files.filter((f) => DEFERRED.has(f)),
  ];
  for (const file of ordered) {
    const full = path.join(MODEL_DIR, file);
    vm.runInThisContext(fs.readFileSync(full, 'utf8'), { filename: full });
  }
  loaded = true;
  return globalThis.PM;
}

export const smooth = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function glowTexture() {
  const c = makeCanvas(64, 64);
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,225,1)');
  gr.addColorStop(0.18, 'rgba(255,235,140,.95)');
  gr.addColorStop(1, 'rgba(255,210,90,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export function makeKit({ seed = 11 } = {}) {
  loadModels();
  const PM = globalThis.PM;
  const scene = new THREE.Scene();
  const frames = [];
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const range = (a, b) => a + (b - a) * rnd();
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const kit = PM.createKit({
    T: THREE,
    scene,
    groundY: () => 0,
    riverX: () => 0,
    riverW: () => 8,
    smooth,
    glowTexture,
    rnd,
    range,
    pick,
    onFrame: (fn) => frames.push(fn),
  });
  kit.frames = frames;
  kit.scene = scene;
  return kit;
}

export function buildFixture(fixture) {
  const PM = loadModels();
  const kit = makeKit({ seed: fixture.seed ?? 11 });
  const result = fixture.invoke(PM, kit);
  if (!result) throw new Error(`Fixture ${fixture.id} returned no object`);
  let root = result;
  if (!result.isObject3D) {
    // Some factories return { root, ... }, arrays, or a plain bundle of meshes;
    // the kit scene is the canonical root in every case.
    root = kit.scene;
  }
  return { kit, root, result, frames: kit.frames.slice() };
}

export function collectStats(root) {
  const materials = new Set();
  const textures = new Set();
  const stats = {
    nodes: 0,
    meshes: 0,
    instancedMeshes: 0,
    instances: 0,
    triangles: 0,
    vertices: 0,
    lines: 0,
    points: 0,
    sprites: 0,
    lights: 0,
    materials: 0,
    textures: 0,
    drawCalls: 0,
  };
  root.traverse((o) => {
    stats.nodes++;
    if (o.isLight) stats.lights++;
    if (o.isSprite) stats.sprites++;
    if (o.isLine) { stats.lines++; stats.drawCalls++; }
    if (o.isPoints) { stats.points++; stats.drawCalls++; }
    if (!o.isMesh) return;
    stats.meshes++;
    stats.drawCalls++;
    if (o.isInstancedMesh) {
      stats.instancedMeshes++;
      stats.instances += o.count;
    }
    const geometry = o.geometry;
    if (geometry) {
      const count = geometry.index ? geometry.index.count : geometry.attributes.position?.count || 0;
      stats.vertices += geometry.attributes.position?.count || 0;
      stats.triangles += Math.floor(count / 3) * (o.isInstancedMesh ? o.count : 1);
    }
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (!m) continue;
      materials.add(m);
      for (const key of ['map', 'emissiveMap', 'normalMap', 'alphaMap', 'aoMap', 'lightMap', 'specularMap']) {
        if (m[key]) textures.add(m[key]);
      }
    }
  });
  stats.materials = materials.size;
  stats.textures = textures.size;
  stats.materialsSet = materials;
  stats.texturesSet = textures;
  return stats;
}

export { THREE };
