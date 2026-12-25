(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,"[project]/runtime/src/asset-manager.js [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "AssetLoadError",
    ()=>AssetLoadError,
    "AssetManager",
    ()=>AssetManager
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$examples$2f$jsm$2f$loaders$2f$GLTFLoader$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/examples/jsm/loaders/GLTFLoader.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$examples$2f$jsm$2f$libs$2f$meshopt_decoder$2e$module$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/examples/jsm/libs/meshopt_decoder.module.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$examples$2f$jsm$2f$utils$2f$SkeletonUtils$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/examples/jsm/utils/SkeletonUtils.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$runtime$2f$src$2f$manifest$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/runtime/src/manifest.js [app-client] (ecmascript)");
;
;
;
;
class AssetLoadError extends Error {
    constructor(message, { assetId, cause, attempts } = {}){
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
    root.traverse((object)=>{
        if (object.geometry) geometries.add(object.geometry);
        const mats = object.material ? Array.isArray(object.material) ? object.material : [
            object.material
        ] : [];
        for (const material of mats){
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
                'specularMap'
            ]){
                if (material[key]) textures.add(material[key]);
            }
        }
    });
    return {
        geometries,
        materials,
        textures
    };
}
function disposeScene(root) {
    const { geometries, materials, textures } = collectGpuResources(root);
    for (const geometry of geometries)geometry.dispose();
    for (const material of materials)material.dispose();
    for (const texture of textures)texture.dispose();
}
async function readWithProgress(response, onChunk) {
    if (!response.body?.getReader) return new Uint8Array(await response.arrayBuffer());
    const total = Number(response.headers.get('content-length') ?? 0);
    const reader = response.body.getReader();
    const chunks = [];
    let loaded = 0;
    for(;;){
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        loaded += value.byteLength;
        onChunk?.(loaded, total);
    }
    const bytes = new Uint8Array(loaded);
    let offset = 0;
    for (const chunk of chunks){
        bytes.set(chunk, offset);
        offset += chunk.byteLength;
    }
    return bytes;
}
const sleep = (ms)=>new Promise((resolve)=>setTimeout(resolve, ms));
class AssetManager {
    constructor({ manifest, baseUrl, fetchImpl = globalThis.fetch, retries = 2, retryDelay = 250, cacheBust = true, onProgress } = {}){
        if (!manifest) throw new Error('AssetManager needs a Manifest instance');
        this.manifest = manifest instanceof __TURBOPACK__imported__module__$5b$project$5d2f$runtime$2f$src$2f$manifest$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Manifest"] ? manifest : new __TURBOPACK__imported__module__$5b$project$5d2f$runtime$2f$src$2f$manifest$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Manifest"](manifest, {
            baseUrl
        });
        this.baseUrl = baseUrl ?? this.manifest.baseUrl;
        // Window.fetch throws "Illegal invocation" if called with a non-Window
        // receiver (e.g. this.fetchImpl()). Bind once at construction.
        this.fetchImpl = fetchImpl.bind(globalThis);
        this.retries = retries;
        this.retryDelay = retryDelay;
        this.cacheBust = cacheBust;
        this.onProgress = onProgress;
        this.loader = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$examples$2f$jsm$2f$loaders$2f$GLTFLoader$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLTFLoader"]();
        this.loader.setMeshoptDecoder(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$examples$2f$jsm$2f$libs$2f$meshopt_decoder$2e$module$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshoptDecoder"]);
        this.cache = new Map();
        this.inflight = new Map();
        this.controllers = new Map();
        this.stats = {
            requests: 0,
            cacheHits: 0,
            failures: 0,
            bytes: 0,
            parsed: 0
        };
    }
    static async fromManifestUrl(url, options = {}) {
        const manifest = await __TURBOPACK__imported__module__$5b$project$5d2f$runtime$2f$src$2f$manifest$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Manifest"].load(url, {
            baseUrl: options.baseUrl,
            fetchImpl: options.fetchImpl,
            signal: options.signal
        });
        return new AssetManager({
            ...options,
            manifest
        });
    }
    urlFor(id) {
        return this.manifest.urlFor(id, {
            cacheBust: this.cacheBust
        });
    }
    has(id) {
        return this.cache.has(id);
    }
    refCount(id) {
        return this.cache.get(id)?.refs ?? 0;
    }
    cachedIds() {
        return [
            ...this.cache.keys()
        ];
    }
    getAnimations(id) {
        return this.cache.get(id)?.animations ?? [];
    }
    getBytes(id) {
        return this.cache.get(id)?.bytes ?? this.manifest.asset(id).bytes ?? 0;
    }
    async preload(ids, { onProgress } = {}) {
        const unique = [
            ...new Set(ids)
        ];
        let completed = 0;
        const total = unique.length;
        const report = (assetId)=>{
            completed++;
            const event = {
                assetId,
                completed,
                total,
                ratio: total === 0 ? 1 : completed / total
            };
            onProgress?.(event);
            this.onProgress?.({
                ...event,
                phase: 'preload'
            });
        };
        await Promise.all(unique.map(async (id)=>{
            await this.load(id, {
                onProgress: (event)=>this.onProgress?.({
                        ...event,
                        phase: 'transfer'
                    })
            });
            report(id);
        }));
        return total;
    }
    load(id, { onProgress } = {}) {
        const cached = this.cache.get(id);
        if (cached) {
            this.stats.cacheHits++;
            return Promise.resolve(cached.gltf);
        }
        if (this.inflight.has(id)) return this.inflight.get(id);
        const promise = this.#load(id, onProgress).finally(()=>this.inflight.delete(id));
        this.inflight.set(id, promise);
        return promise;
    }
    /**
   * Loads one asset once, then returns an independent clone per caller and
   * increments its reference count. `release` must be called for every acquire.
   */ async acquire(id, { onProgress } = {}) {
        const gltf = await this.load(id, {
            onProgress
        });
        const entry = this.cache.get(id);
        entry.refs++;
        const instance = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$examples$2f$jsm$2f$utils$2f$SkeletonUtils$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["clone"])(entry.scene);
        instance.userData = {
            ...instance.userData ?? {},
            assetId: id
        };
        return {
            id,
            object: instance,
            animations: entry.animations,
            refs: entry.refs
        };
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
   */ async pin(ids) {
        for (const id of [
            ...new Set(ids)
        ]){
            await this.load(id);
            const entry = this.cache.get(id);
            if (entry) entry.pins = (entry.pins ?? 0) + 1;
        }
    }
    unpin(ids) {
        for (const id of [
            ...new Set(ids)
        ]){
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
        for (const [id, entry] of this.cache)this.#disposeEntry(id, entry);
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
        for(let attempt = 0; attempt <= this.retries; attempt++){
            const controller = new AbortController();
            this.controllers.set(id, controller);
            try {
                this.stats.requests++;
                const response = await this.fetchImpl(url, {
                    signal: controller.signal,
                    credentials: 'same-origin',
                    cache: 'force-cache'
                });
                if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
                const expected = meta.bytes || Number(response.headers.get('content-length') ?? 0);
                const bytes = await readWithProgress(response, (loaded, total)=>{
                    const size = total || expected;
                    onProgress?.({
                        assetId: id,
                        loaded,
                        total: size,
                        ratio: size ? loaded / size : 0
                    });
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
                    meta
                };
                this.cache.set(id, entry);
                onProgress?.({
                    assetId: id,
                    loaded: bytes.byteLength,
                    total: bytes.byteLength,
                    ratio: 1
                });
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
            attempts: this.retries + 1
        });
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/runtime/src/boot.js [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "startGame",
    ()=>startGame
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$runtime$2f$src$2f$asset$2d$manager$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/runtime/src/asset-manager.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$runtime$2f$src$2f$engine$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/runtime/src/engine.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$runtime$2f$src$2f$games$2f$registry$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/runtime/src/games/registry.js [app-client] (ecmascript)");
;
;
;
async function startGame({ canvas, gameId, levelId, manifestUrl = '/assets/manifest.json', assetBaseUrl, onProgress, onReady, onError } = {}) {
    const assets = await __TURBOPACK__imported__module__$5b$project$5d2f$runtime$2f$src$2f$asset$2d$manager$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AssetManager"].fromManifestUrl(manifestUrl, {
        baseUrl: assetBaseUrl,
        onProgress
    });
    const engine = new __TURBOPACK__imported__module__$5b$project$5d2f$runtime$2f$src$2f$engine$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GameEngine"]({
        canvas,
        assets
    });
    try {
        const module = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$runtime$2f$src$2f$games$2f$registry$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["loadGame"])(gameId);
        const game = await module.createGame({
            engine,
            levelId
        });
        engine.start({
            update: game.update
        });
        onReady?.({
            engine,
            game
        });
        return {
            engine,
            game,
            assets,
            stats: ()=>engine.stats,
            stop () {
                game.dispose?.();
                engine.dispose();
            }
        };
    } catch (error) {
        engine.dispose();
        onError?.(error);
        throw error;
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/runtime/src/engine.js [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "GameEngine",
    ()=>GameEngine
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$module$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/build/three.module.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$examples$2f$jsm$2f$controls$2f$OrbitControls$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/examples/jsm/controls/OrbitControls.js [app-client] (ecmascript)");
;
;
class GameEngine {
    constructor({ canvas, assets, background = 0x221c32, fog = true, shadows = true } = {}){
        if (!canvas) throw new Error('GameEngine needs a canvas');
        if (!assets) throw new Error('GameEngine needs an AssetManager');
        this.assets = assets;
        this.canvas = canvas;
        this.scene = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$module$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Scene"]();
        this.scene.background = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$module$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Color"](background);
        if (fog) this.scene.fog = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$module$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fog"](background, 26, 60);
        this.camera = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$module$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PerspectiveCamera"](48, 1, 0.1, 120);
        this.camera.position.set(6.5, 4.6, 9);
        this.renderer = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$module$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["WebGLRenderer"]({
            canvas,
            antialias: true,
            powerPreference: 'high-performance'
        });
        this.renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio ?? 1, 2));
        this.renderer.shadowMap.enabled = shadows;
        this.renderer.shadowMap.type = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$module$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PCFSoftShadowMap"];
        this.controls = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$examples$2f$jsm$2f$controls$2f$OrbitControls$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["OrbitControls"](this.camera, canvas);
        this.controls.target.set(0, 0.8, 0);
        this.controls.enableDamping = true;
        this.controls.maxPolarAngle = Math.PI * 0.48;
        this.controls.minDistance = 3;
        this.controls.maxDistance = 28;
        this.#setupLights();
        this.instances = [];
        this.mixers = new Set();
        this.clock = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$module$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Clock"]();
        this.raf = 0;
        this.running = false;
        this.update = null;
        this.stats = {
            calls: 0,
            triangles: 0,
            assets: 0,
            geometries: 0,
            textures: 0
        };
        this.resizeObserver = new ResizeObserver(()=>this.resize());
        this.resizeObserver.observe(canvas.parentElement ?? canvas);
        this.resize();
    }
    #setupLights() {
        const hemi = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$module$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["HemisphereLight"](0x93a2ff, 0x4a2a20, 0.85);
        this.scene.add(hemi);
        const key = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$module$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DirectionalLight"](0xffd9a0, 1.05);
        key.position.set(7, 12, 6);
        key.castShadow = true;
        key.shadow.mapSize.set(1024, 1024);
        key.shadow.camera.left = -16;
        key.shadow.camera.right = 16;
        key.shadow.camera.top = 16;
        key.shadow.camera.bottom = -16;
        this.scene.add(key);
        const rim = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$module$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DirectionalLight"](0x7fa6ff, 0.28);
        rim.position.set(-8, 6, -7);
        this.scene.add(rim);
    }
    resize() {
        const host = this.canvas.parentElement ?? this.canvas;
        const width = Math.max(1, host.clientWidth || 1);
        const height = Math.max(1, host.clientHeight || 1);
        this.renderer.setSize(width, height, false);
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
    }
    async preload(ids, options) {
        return this.assets.preload(ids, options);
    }
    /**
   * @param {string} id manifest asset id
   * @param {{position?:number[], rotation?:number[], scale?:number|number[], animation?:boolean}} options
   */ async spawn(id, { position = [
        0,
        0,
        0
    ], rotation = [
        0,
        0,
        0
    ], scale = 1, animation = true } = {}) {
        const asset = await this.assets.acquire(id);
        const object = asset.object;
        object.position.set(position[0], position[1], position[2]);
        object.rotation.set(rotation[0], rotation[1], rotation[2]);
        if (Array.isArray(scale)) object.scale.set(scale[0], scale[1], scale[2]);
        else object.scale.setScalar(scale);
        // glTF has no castShadow/receiveShadow flags; restore the source intent.
        object.traverse((child)=>{
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
            }
        });
        this.scene.add(object);
        let mixer = null;
        if (animation && asset.animations.length > 0) {
            mixer = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$module$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AnimationMixer"](object);
            for (const clip of asset.animations)mixer.clipAction(clip).play();
            this.mixers.add(mixer);
        }
        const record = {
            id,
            object,
            mixer,
            asset
        };
        this.instances.push(record);
        return record;
    }
    release(record) {
        if (!record || record.released) return;
        record.released = true;
        record.object.removeFromParent();
        if (record.mixer) {
            record.mixer.stopAllAction();
            record.mixer.uncacheRoot(record.object);
            this.mixers.delete(record.mixer);
        }
        this.assets.release(record.id);
        this.instances = this.instances.filter((item)=>item !== record);
    }
    clear() {
        for (const record of [
            ...this.instances
        ])this.release(record);
    }
    start({ update } = {}) {
        if (this.running) return this;
        this.running = true;
        this.update = update ?? null;
        this.clock.start();
        const loop = ()=>{
            if (!this.running) return;
            this.raf = requestAnimationFrame(loop);
            const dt = Math.min(this.clock.getDelta(), 0.1);
            const elapsed = this.clock.elapsedTime;
            for (const mixer of this.mixers)mixer.update(dt);
            this.update?.(dt, elapsed, this);
            this.controls.update();
            this.renderer.render(this.scene, this.camera);
            const info = this.renderer.info;
            this.stats.calls = info.render.calls;
            this.stats.triangles = info.render.triangles;
            this.stats.assets = this.instances.length;
            this.stats.geometries = info.memory.geometries;
            this.stats.textures = info.memory.textures;
        };
        loop();
        return this;
    }
    stop() {
        this.running = false;
        cancelAnimationFrame(this.raf);
        this.raf = 0;
    }
    dispose() {
        this.stop();
        this.clear();
        this.controls.dispose();
        this.resizeObserver.disconnect();
        this.assets.disposeAll();
        this.renderer.dispose();
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/runtime/src/games/registry.js [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "hasGame",
    ()=>hasGame,
    "loadGame",
    ()=>loadGame
]);
// Static import specifiers are required for bundlers to create one chunk per
// game. The launcher never imports this file.
const LOADERS = {
    'night-market': ()=>__turbopack_context__.A("[project]/runtime/src/games/night-market/index.js [app-client] (ecmascript, async loader)")
};
function hasGame(id) {
    return Object.hasOwn(LOADERS, id);
}
function loadGame(id) {
    const loader = LOADERS[id];
    if (!loader) return Promise.reject(new Error(`Unknown game module "${id}"`));
    return loader();
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/runtime/src/manifest.js [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "Manifest",
    ()=>Manifest,
    "ManifestError",
    ()=>ManifestError,
    "validateManifest",
    ()=>validateManifest
]);
class ManifestError extends Error {
    constructor(message){
        super(message);
        this.name = 'ManifestError';
    }
}
const isObject = (value)=>value != null && typeof value === 'object' && !Array.isArray(value);
function validateManifest(data) {
    if (!isObject(data)) throw new ManifestError('Manifest must be an object');
    if (data.schemaVersion !== 1) throw new ManifestError(`Unsupported manifest schemaVersion: ${data.schemaVersion}`);
    if (!isObject(data.assets)) throw new ManifestError('Manifest.assets must be an object');
    for (const [id, asset] of Object.entries(data.assets)){
        if (!isObject(asset) || typeof asset.url !== 'string' || asset.url.length === 0) {
            throw new ManifestError(`Asset "${id}" needs a non-empty url`);
        }
        if (asset.bytes != null && !(asset.bytes > 0)) throw new ManifestError(`Asset "${id}" has invalid bytes`);
    }
    if (data.games != null) {
        if (!isObject(data.games)) throw new ManifestError('Manifest.games must be an object');
        for (const [gameId, game] of Object.entries(data.games)){
            if (!isObject(game)) throw new ManifestError(`Game "${gameId}" must be an object`);
            if (game.shared != null && !Array.isArray(game.shared)) throw new ManifestError(`Game "${gameId}".shared must be an array`);
            if (game.levels != null) {
                if (!isObject(game.levels)) throw new ManifestError(`Game "${gameId}".levels must be an object`);
                for (const [levelId, level] of Object.entries(game.levels)){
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
class Manifest {
    constructor(data, { baseUrl } = {}){
        this.data = validateManifest(data);
        this.baseUrl = baseUrl ?? data.baseUrl ?? '';
        this.version = data.version ?? 'dev';
    }
    static async load(url, { fetchImpl = globalThis.fetch, baseUrl, signal } = {}) {
        if (!url) throw new ManifestError('manifestUrl is required');
        const response = await fetchImpl(url, {
            signal,
            cache: 'no-cache'
        });
        if (!response.ok) throw new ManifestError(`Manifest request failed: HTTP ${response.status}`);
        return new Manifest(await response.json(), {
            baseUrl
        });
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
   */ urlFor(id, { cacheBust = true } = {}) {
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
        return [
            ...this.game(gameId)?.shared ?? []
        ];
    }
    levelAssets(gameId, levelId) {
        const level = this.game(gameId)?.levels?.[levelId];
        if (!level) throw new ManifestError(`Unknown level "${gameId}/${levelId}"`);
        return [
            ...level.assets
        ];
    }
    /** Shared assets + level-specific assets, de-duplicated. */ assetsForLevel(gameId, levelId) {
        return [
            ...new Set([
                ...this.sharedAssets(gameId),
                ...this.levelAssets(gameId, levelId)
            ])
        ];
    }
    levelIds(gameId) {
        return Object.keys(this.game(gameId)?.levels ?? {});
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
})]);})()

//# sourceMappingURL=runtime_src_0vsszid3l1fwk._.js.map