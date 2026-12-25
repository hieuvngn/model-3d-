import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { Manifest } from './manifest.js';

export class AssetLoadError extends Error {
  constructor(message, { assetId, cause, attempts } = {}) {
    super(message);
    this.name = 'AssetLoadError';
    this.assetId = assetId;
    this.cause = cause;
    this.attempts = attempts;
  }
}

function collectGpuResources(root) {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  root.traverse((object) => {
    if (object.geometry) geometries.add(object.geometry);
    const mats = object.material ? (Array.isArray(object.material) ? object.material : [object.material]) : [];
    for (const material of mats) {
      if (!material) continue;
      materials.add(material);
      for (const key of [
        'map',
        'normalMap',
        'roughnessMap',
        'metalnessMap',
        'emissiveMap',
        'aoMap',
        'alphaMap',
        'specularMap',
      ]) {
        if (material[key]) textures.add(material[key]);
      }
    }
  });
  return { geometries, materials, textures };
}

function disposeScene(root) {
  const { geometries, materials, textures } = collectGpuResources(root);
  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) material.dispose();
  for (const texture of textures) texture.dispose();
}

async function readWithProgress(response, onChunk) {
  if (!response.body?.getReader) return new Uint8Array(await response.arrayBuffer());
  const total = Number(response.headers.get('content-length') ?? 0);
  const reader = response.body.getReader();
  const chunks = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.byteLength;
    onChunk?.(loaded, total);
  }
  const bytes = new Uint8Array(loaded);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export class AssetManager {
  constructor({ manifest, baseUrl, fetchImpl = globalThis.fetch, retries = 2, retryDelay = 250, cacheBust = true, onProgress } = {}) {
    if (!manifest) throw new Error('AssetManager needs a Manifest instance');
    this.manifest = manifest instanceof Manifest ? manifest : new Manifest(manifest, { baseUrl });
    this.baseUrl = baseUrl ?? this.manifest.baseUrl;
    // Window.fetch throws "Illegal invocation" if called with a non-Window
    // receiver (e.g. this.fetchImpl()). Bind once at construction.
    this.fetchImpl = fetchImpl.bind(globalThis);
    this.retries = retries;
    this.retryDelay = retryDelay;
    this.cacheBust = cacheBust;
    this.onProgress = onProgress;

    this.loader = new GLTFLoader();
    this.loader.setMeshoptDecoder(MeshoptDecoder);
    this.cache = new Map();
    this.inflight = new Map();
    this.controllers = new Map();
    this.stats = { requests: 0, cacheHits: 0, failures: 0, bytes: 0, parsed: 0 };
  }

  static async fromManifestUrl(url, options = {}) {
    const manifest = await Manifest.load(url, { baseUrl: options.baseUrl, fetchImpl: options.fetchImpl, signal: options.signal });
    return new AssetManager({ ...options, manifest });
  }

  urlFor(id) {
    return this.manifest.urlFor(id, { cacheBust: this.cacheBust });
  }

  has(id) {
    return this.cache.has(id);
  }

  refCount(id) {
    return this.cache.get(id)?.refs ?? 0;
  }

  cachedIds() {
    return [...this.cache.keys()];
  }

  getAnimations(id) {
    return this.cache.get(id)?.animations ?? [];
  }

  getBytes(id) {
    return this.cache.get(id)?.bytes ?? this.manifest.asset(id).bytes ?? 0;
  }

  async preload(ids, { onProgress } = {}) {
    const unique = [...new Set(ids)];
    let completed = 0;
    const total = unique.length;
    const report = (assetId) => {
      completed++;
      const event = { assetId, completed, total, ratio: total === 0 ? 1 : completed / total };
      onProgress?.(event);
      this.onProgress?.({ ...event, phase: 'preload' });
    };
    await Promise.all(
      unique.map(async (id) => {
        await this.load(id, { onProgress: (event) => this.onProgress?.({ ...event, phase: 'transfer' }) });
        report(id);
      }),
    );
    return total;
  }

  load(id, { onProgress } = {}) {
    const cached = this.cache.get(id);
    if (cached) {
      this.stats.cacheHits++;
      return Promise.resolve(cached.gltf);
    }
    if (this.inflight.has(id)) return this.inflight.get(id);
    const promise = this.#load(id, onProgress).finally(() => this.inflight.delete(id));
    this.inflight.set(id, promise);
    return promise;
  }

  /**
   * Loads one asset once, then returns an independent clone per caller and
   * increments its reference count. `release` must be called for every acquire.
   */
  async acquire(id, { onProgress } = {}) {
    const gltf = await this.load(id, { onProgress });
    const entry = this.cache.get(id);
    entry.refs++;
    const instance = cloneSkeleton(entry.scene);
    instance.userData = { ...(instance.userData ?? {}), assetId: id };
    return { id, object: instance, animations: entry.animations, refs: entry.refs };
  }

  release(id) {
    const entry = this.cache.get(id);
    if (!entry) return 0;
    entry.refs = Math.max(0, entry.refs - 1);
    if (entry.refs === 0) {
      if (entry.pins === 0) {
        this.#disposeEntry(id, entry);
        return 0;
      }
    }
    return entry.refs;
  }

  /**
   * Pins an asset in cache without an instance reference. Used for shared
   * assets that must survive level switches; still disposed by disposeAll().
   */
  async pin(ids) {
    for (const id of [...new Set(ids)]) {
      await this.load(id);
      const entry = this.cache.get(id);
      if (entry) entry.pins = (entry.pins ?? 0) + 1;
    }
  }

  unpin(ids) {
    for (const id of [...new Set(ids)]) {
      const entry = this.cache.get(id);
      if (!entry) continue;
      entry.pins = Math.max(0, (entry.pins ?? 0) - 1);
      if (entry.pins === 0 && entry.refs === 0) this.#disposeEntry(id, entry);
    }
  }

  pins(id) {
    return this.cache.get(id)?.pins ?? 0;
  }

  dispose(id) {
    const entry = this.cache.get(id);
    if (!entry) return;
    this.#disposeEntry(id, entry);
  }

  disposeAll() {
    for (const [id, entry] of this.cache) this.#disposeEntry(id, entry);
  }

  #disposeEntry(id, entry) {
    this.controllers.get(id)?.abort();
    this.controllers.delete(id);
    disposeScene(entry.scene);
    this.cache.delete(id);
  }

  async #load(id, onProgress) {
    const meta = this.manifest.asset(id);
    const url = this.urlFor(id);
    let lastError;
    for (let attempt = 0; attempt <= this.retries; attempt++) {
      const controller = new AbortController();
      this.controllers.set(id, controller);
      try {
        this.stats.requests++;
        const response = await this.fetchImpl(url, {
          signal: controller.signal,
          credentials: 'same-origin',
          cache: 'force-cache',
        });
        if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
        const expected = meta.bytes || Number(response.headers.get('content-length') ?? 0);
        const bytes = await readWithProgress(response, (loaded, total) => {
          const size = total || expected;
          onProgress?.({ assetId: id, loaded, total: size, ratio: size ? loaded / size : 0 });
        });
        this.stats.bytes += bytes.byteLength;
        const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
        const gltf = await this.loader.parseAsync(buffer, url.slice(0, url.lastIndexOf('/') + 1));
        this.stats.parsed++;
        const entry = {
          id,
          gltf,
          scene: gltf.scene,
          animations: gltf.animations,
          refs: 0,
          pins: 0,
          bytes: bytes.byteLength,
          meta,
        };
        this.cache.set(id, entry);
        onProgress?.({ assetId: id, loaded: bytes.byteLength, total: bytes.byteLength, ratio: 1 });
        this.controllers.delete(id);
        return gltf;
      } catch (error) {
        this.controllers.delete(id);
        lastError = error;
        console.error(`[assets] ${id} attempt ${attempt + 1}/${this.retries + 1} failed:`, error);
        if (attempt < this.retries) await sleep(this.retryDelay * 2 ** attempt);
      }
    }
    this.stats.failures++;
    throw new AssetLoadError(`Failed to load asset "${id}" after ${this.retries + 1} attempt(s)`, {
      assetId: id,
      cause: lastError,
      attempts: this.retries + 1,
    });
  }
}
