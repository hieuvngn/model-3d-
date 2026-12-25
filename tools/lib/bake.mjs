import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { buildFixture, collectStats } from './models.mjs';

const EPS = 1e-5;

function closeArray(a, b, eps = EPS) {
  if (!a || !b || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > eps) return false;
  return true;
}

function materialSnapshot(material) {
  return {
    color: material.color?.getHexString(),
    emissive: material.emissive?.getHexString(),
    opacity: material.opacity,
    emissiveIntensity: material.emissiveIntensity,
    map: material.map?.uuid,
    side: material.side,
    transparent: material.transparent,
  };
}

function snapshotMaterials(root) {
  const out = [];
  root.traverse((o) => {
    if (o.material) {
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      out.push({ object: o, mats: mats.map(materialSnapshot) });
    }
    if (o.isLight) out.push({ object: o, intensity: o.intensity });
  });
  return out;
}

function materialsChanged(root, baseline) {
  for (const entry of baseline) {
    if (entry.intensity !== undefined) {
      if (Math.abs(entry.object.intensity - entry.intensity) > 1e-4) return `light intensity changed on ${entry.object.type}`;
      continue;
    }
    const mats = Array.isArray(entry.object.material) ? entry.object.material : [entry.object.material];
    for (let i = 0; i < mats.length; i++) {
      const a = materialSnapshot(mats[i]);
      const b = entry.mats[i];
      for (const key of Object.keys(b)) {
        if (typeof b[key] === 'number') {
          if (Math.abs(a[key] - b[key]) > 1e-4) return `material.${key} animated on ${entry.object.name || entry.object.type}`;
        } else if (a[key] !== b[key]) {
          return `material.${key} animated on ${entry.object.name || entry.object.type}`;
        }
      }
    }
  }
  return null;
}

export function bakeFlatShading(root) {
  const cache = new Map();
  root.traverse((o) => {
    if (!o.isMesh || !o.geometry || !o.material) return;
    if (o.isInstancedMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    if (!mats.some((m) => m.flatShading)) return;
    if (!cache.has(o.geometry)) {
      const src = o.geometry;
      const g = src.index ? src.toNonIndexed() : src.clone();
      g.computeVertexNormals();
      cache.set(src, g);
    }
    o.geometry = cache.get(o.geometry);
  });
}

// glTF has no flatShading material flag; PBR replaces Phong. The source art is
// matte paper, so metalness 0 / roughness ~0.9 preserves the intent far better
// than the exporter default (0.5 / 0.5).
export function remapMaterials(root) {
  const converted = new Map();
  root.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    const convert = (m) => {
      if (!m.isMeshPhongMaterial && !m.isMeshLambertMaterial) return m;
      if (converted.has(m)) return converted.get(m);
      {
        const std = new THREE.MeshStandardMaterial({
          name: m.name,
          color: m.color,
          emissive: m.emissive,
          emissiveIntensity: m.emissiveIntensity,
          map: m.map || null,
          emissiveMap: m.emissiveMap || null,
          aoMap: m.aoMap || null,
          alphaMap: m.alphaMap || null,
          normalMap: m.normalMap || null,
          vertexColors: m.vertexColors,
          side: m.side,
          transparent: m.transparent,
          opacity: m.opacity,
          alphaTest: m.alphaTest,
          depthWrite: m.depthWrite,
          metalness: 0,
          roughness: 0.9,
        });
        std.userData = { ...(m.userData || {}), sourceType: m.type };
        converted.set(m, std);
        return std;
      }
    };
    o.material = Array.isArray(o.material) ? o.material.map(convert) : convert(o.material);
  });
}

export function stripUnsupported(root) {
  const removed = { sprites: 0, instanced: 0, cameras: 0, others: 0 };
  const doomed = [];
  root.traverse((o) => {
    if (o.isSprite) {
      removed.sprites++;
      doomed.push(o);
    } else if (o.isInstancedMesh) {
      removed.instanced++;
      doomed.push(o);
    } else if (o.isCamera) {
      removed.cameras++;
      doomed.push(o);
    } else if (!o.isMesh && !o.isLine && !o.isPoints && !o.isObject3D) {
      removed.others++;
      doomed.push(o);
    }
  });
  for (const o of doomed) o.parent?.remove(o);
  return removed;
}

function assignNames(root) {
  let i = 0;
  root.traverse((o) => {
    o.name = `n${String(i++).padStart(4, '0')}`;
  });
}

function runAt(frames, t) {
  for (const fn of frames) fn(t);
}

function captureTransforms(root) {
  const map = new Map();
  root.traverse((o) => {
    map.set(o, {
      position: o.position.toArray(),
      quaternion: o.quaternion.toArray(),
      scale: o.scale.toArray(),
    });
  });
  return map;
}

/**
 * Bakes the model's onFrame callbacks into a glTF animation clip.
 * Requires a known exact period (fixture.duration). Material, light and sprite
 * animation cannot be represented by glTF node animation and is rejected.
 */
export function bakeAnimation(root, frames, { duration, sampleHz = 30, name = 'Idle' }) {
  if (!frames.length) return { clip: null, trackNodes: 0, keys: 0, tracks: 0 };
  if (!duration) throw new Error('Animated fixture needs an explicit exact duration');

  const baseline = captureTransforms(root);
  const mats = snapshotMaterials(root);
  const samples = Math.round(duration * sampleHz);
  const times = [];
  const perNode = new Map();
  for (const node of baseline.keys()) {
    perNode.set(node, { position: [], quaternion: [], scale: [] });
  }

  for (let i = 0; i <= samples; i++) {
    const t = (i / samples) * duration;
    times.push(t);
    runAt(frames, t);
    const current = captureTransforms(root);
    for (const [node, tr] of current) {
      const v = perNode.get(node);
      v.position.push(...tr.position);
      v.quaternion.push(...tr.quaternion);
      v.scale.push(...tr.scale);
    }
    const bad = materialsChanged(root, mats);
    if (bad) throw new Error(`${bad}; GLB node animation cannot preserve it`);
  }

  // Confirm the sampled loop closes exactly.
  runAt(frames, 0);
  const startAtZero = captureTransforms(root);
  runAt(frames, duration);
  const end = captureTransforms(root);
  for (const [node, tr] of startAtZero) {
    const e = end.get(node);
    if (!closeArray(tr.position, e.position, 1e-4) || !closeArray(tr.quaternion, e.quaternion, 1e-4)) {
      throw new Error(`Animation for ${node.name || node.type} does not loop at t=${duration}`);
    }
  }
  runAt(frames, 0);

  const tracks = [];
  let animatedNodes = 0;
  for (const [node, base] of baseline) {
    const v = perNode.get(node);
    const n = node.name;
    let pChanged = false;
    let qChanged = false;
    let sChanged = false;
    for (let i = 0; i < times.length; i++) {
      if (!pChanged && !closeArray(v.position.slice(i * 3, i * 3 + 3), base.position)) pChanged = true;
      if (!qChanged && !closeArray(v.quaternion.slice(i * 4, i * 4 + 4), base.quaternion)) qChanged = true;
      if (!sChanged && !closeArray(v.scale.slice(i * 3, i * 3 + 3), base.scale)) sChanged = true;
      if (pChanged && qChanged && sChanged) break;
    }
    if (!pChanged && !qChanged && !sChanged) continue;
    animatedNodes++;
    if (pChanged) tracks.push(new THREE.VectorKeyframeTrack(`${n}.position`, times, v.position));
    if (qChanged) tracks.push(new THREE.QuaternionKeyframeTrack(`${n}.quaternion`, times, v.quaternion));
    if (sChanged) tracks.push(new THREE.VectorKeyframeTrack(`${n}.scale`, times, v.scale));
  }
  const clip = new THREE.AnimationClip(name, duration, tracks);
  return { clip, trackNodes: animatedNodes, keys: times.length, tracks: tracks.length };
}

/**
 * Collapses every static mesh into a single root-level group, baking its world
 * transform into the geometry. This lets gltf-transform's `join` reduce draw
 * calls to one per material. Subtrees containing animated nodes are preserved.
 */
export function collapseStaticGeometry(root, animatedNodes = new Set()) {
  const protectedNodes = new Set();
  for (const node of animatedNodes) {
    let n = node;
    while (n) {
      protectedNodes.add(n);
      n = n.parent;
    }
    node.traverse((child) => protectedNodes.add(child));
  }
  root.updateWorldMatrix(true, true);
  const rootInv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const meshes = [];
  root.traverse((o) => {
    if (o.isMesh && !o.isInstancedMesh) meshes.push(o);
  });
  let collapsed = 0;
  const staticGroup = new THREE.Group();
  staticGroup.name = '';
  root.add(staticGroup);
  for (const mesh of meshes) {
    if (protectedNodes.has(mesh)) continue;
    const rel = new THREE.Matrix4().copy(rootInv).multiply(mesh.matrixWorld);
    const geometry = mesh.geometry.clone();
    geometry.applyMatrix4(rel);
    const next = new THREE.Mesh(geometry, mesh.material);
    next.name = '';
    next.castShadow = mesh.castShadow;
    next.receiveShadow = mesh.receiveShadow;
    staticGroup.add(next);
    mesh.parent?.remove(mesh);
    collapsed++;
  }
  return { collapsed, protectedNodes: protectedNodes.size };
}

export async function exportGLB(root, { animations = [], name = 'asset' } = {}) {
  const scene = new THREE.Scene();
  scene.name = name;
  scene.add(root);
  const exporter = new GLTFExporter();
  const buffer = await new Promise((resolve, reject) => {
    exporter.parse(scene, resolve, reject, {
      binary: true,
      onlyVisible: true,
      animations,
      truncateDrawRange: true,
    });
  });
  return Buffer.from(buffer);
}

export function prepareFixture(fixture) {
  const { kit, root, frames } = buildFixture(fixture);
  const sourceStats = collectStats(root);
  const removed = stripUnsupported(root);
  bakeFlatShading(root);
  remapMaterials(root);
  assignNames(root);
  const stats = collectStats(root);
  return { kit, root, frames, sourceStats, stats, removed };
}
