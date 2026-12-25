export class ManifestError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ManifestError';
  }
}

const isObject = (value) => value != null && typeof value === 'object' && !Array.isArray(value);

export function validateManifest(data) {
  if (!isObject(data)) throw new ManifestError('Manifest must be an object');
  if (data.schemaVersion !== 1) throw new ManifestError(`Unsupported manifest schemaVersion: ${data.schemaVersion}`);
  if (!isObject(data.assets)) throw new ManifestError('Manifest.assets must be an object');
  for (const [id, asset] of Object.entries(data.assets)) {
    if (!isObject(asset) || typeof asset.url !== 'string' || asset.url.length === 0) {
      throw new ManifestError(`Asset "${id}" needs a non-empty url`);
    }
    if (asset.bytes != null && !(asset.bytes > 0)) throw new ManifestError(`Asset "${id}" has invalid bytes`);
  }
  if (data.games != null) {
    if (!isObject(data.games)) throw new ManifestError('Manifest.games must be an object');
    for (const [gameId, game] of Object.entries(data.games)) {
      if (!isObject(game)) throw new ManifestError(`Game "${gameId}" must be an object`);
      if (game.shared != null && !Array.isArray(game.shared)) throw new ManifestError(`Game "${gameId}".shared must be an array`);
      if (game.levels != null) {
        if (!isObject(game.levels)) throw new ManifestError(`Game "${gameId}".levels must be an object`);
        for (const [levelId, level] of Object.entries(game.levels)) {
          if (!Array.isArray(level.assets)) throw new ManifestError(`Level "${gameId}/${levelId}" needs assets[]`);
        }
      }
    }
  }
  return data;
}

function joinUrl(base, path) {
  if (!base || /^[a-z]+:\/\//i.test(path)) return path;
  if (path.startsWith('/')) return /^[a-z]+:\/\//i.test(base) ? new URL(path, base).toString() : path;
  if (/^[a-z]+:\/\//i.test(base)) {
    return new URL(path, base.endsWith('/') ? base : `${base}/`).toString();
  }
  return `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
}

export class Manifest {
  constructor(data, { baseUrl } = {}) {
    this.data = validateManifest(data);
    this.baseUrl = baseUrl ?? data.baseUrl ?? '';
    this.version = data.version ?? 'dev';
  }

  static async load(url, { fetchImpl = globalThis.fetch, baseUrl, signal } = {}) {
    if (!url) throw new ManifestError('manifestUrl is required');
    const response = await fetchImpl(url, { signal, cache: 'no-cache' });
    if (!response.ok) throw new ManifestError(`Manifest request failed: HTTP ${response.status}`);
    return new Manifest(await response.json(), { baseUrl });
  }

  asset(id) {
    const asset = this.data.assets[id];
    if (!asset) throw new ManifestError(`Unknown asset "${id}"`);
    return asset;
  }

  has(id) {
    return Object.hasOwn(this.data.assets, id);
  }

  /**
   * Asset URLs stay manifest-relative; the manager only prepends the configured
   * base URL. Game logic never sees a hostname.
   */
  urlFor(id, { cacheBust = true } = {}) {
    const asset = this.asset(id);
    let url = joinUrl(this.baseUrl, asset.url);
    if (cacheBust) {
      const token = asset.sha256?.slice(0, 12) ?? this.version;
      if (token) url += `${url.includes('?') ? '&' : '?'}v=${encodeURIComponent(token)}`;
    }
    return url;
  }

  game(id) {
    return this.data.games?.[id] ?? null;
  }

  sharedAssets(gameId) {
    return [...(this.game(gameId)?.shared ?? [])];
  }

  levelAssets(gameId, levelId) {
    const level = this.game(gameId)?.levels?.[levelId];
    if (!level) throw new ManifestError(`Unknown level "${gameId}/${levelId}"`);
    return [...level.assets];
  }

  /** Shared assets + level-specific assets, de-duplicated. */
  assetsForLevel(gameId, levelId) {
    return [...new Set([...this.sharedAssets(gameId), ...this.levelAssets(gameId, levelId)])];
  }

  levelIds(gameId) {
    return Object.keys(this.game(gameId)?.levels ?? {});
  }
}
