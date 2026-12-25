import fs from 'node:fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

// Minimal image surface for GLTFLoader in Node. Geometry/material inspection
// does not need real pixels; WebP detection needs a 1x1 successful decode.
if (typeof globalThis.createImageBitmap === 'undefined') {
  globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
}
if (typeof globalThis.Image === 'undefined') {
  globalThis.Image = class Image {
    constructor() {
      this.height = 1;
      this.width = 1;
    }
    set src(_value) {
      queueMicrotask(() => this.onload?.());
    }
  };
}

export async function loadGLB(file) {
  const buffer = fs.readFileSync(file);
  const arrayBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  return loader.parseAsync(arrayBuffer, '');
}

export function sceneStats(scene) {
  const materials = new Set();
  const textures = new Set();
  const stats = { meshes: 0, triangles: 0, materials: 0, textures: 0, lights: 0, nodes: 0 };
  scene.updateMatrixWorld(true);
  scene.traverse((o) => {
    stats.nodes++;
    if (o.isLight) stats.lights++;
    if (!o.isMesh) return;
    stats.meshes++;
    const g = o.geometry;
    if (g) {
      const count = g.index ? g.index.count : g.attributes.position?.count || 0;
      stats.triangles += Math.floor(count / 3);
    }
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (!m) continue;
      materials.add(m);
      for (const key of ['map', 'normalMap', 'emissiveMap', 'aoMap']) if (m[key]) textures.add(m[key]);
    }
  });
  stats.materials = materials.size;
  stats.textures = textures.size;
  stats.materialSet = materials;
  stats.textureSet = textures;
  return stats;
}

export function meshBounds(scene) {
  const box = new THREE.Box3();
  box.makeEmpty();
  const v = new THREE.Vector3();
  scene.updateMatrixWorld(true);
  scene.traverse((o) => {
    if (!o.isMesh || !o.geometry?.attributes?.position) return;
    const pos = o.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
      box.expandByPoint(v);
    }
  });
  return box;
}
