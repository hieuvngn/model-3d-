import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/**
 * Shared game engine: renderer, scene, camera, loop, asset lifecycle.
 * Game modules own all gameplay decisions and call spawn()/release().
 */
export class GameEngine {
  constructor({ canvas, assets, background = 0x221c32, fog = true, shadows = true } = {}) {
    if (!canvas) throw new Error('GameEngine needs a canvas');
    if (!assets) throw new Error('GameEngine needs an AssetManager');
    this.assets = assets;
    this.canvas = canvas;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(background);
    if (fog) this.scene.fog = new THREE.Fog(background, 26, 60);

    this.camera = new THREE.PerspectiveCamera(48, 1, 0.1, 120);
    this.camera.position.set(6.5, 4.6, 9);
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio ?? 1, 2));
    this.renderer.shadowMap.enabled = shadows;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.target.set(0, 0.8, 0);
    this.controls.enableDamping = true;
    this.controls.maxPolarAngle = Math.PI * 0.48;
    this.controls.minDistance = 3;
    this.controls.maxDistance = 28;

    this.#setupLights();
    this.instances = [];
    this.mixers = new Set();
    this.clock = new THREE.Clock();
    this.raf = 0;
    this.running = false;
    this.update = null;
    this.stats = { calls: 0, triangles: 0, assets: 0, geometries: 0, textures: 0 };
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas.parentElement ?? canvas);
    this.resize();
  }

  #setupLights() {
    const hemi = new THREE.HemisphereLight(0x93a2ff, 0x4a2a20, 0.85);
    this.scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffd9a0, 1.05);
    key.position.set(7, 12, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -16;
    key.shadow.camera.right = 16;
    key.shadow.camera.top = 16;
    key.shadow.camera.bottom = -16;
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0x7fa6ff, 0.28);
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
   */
  async spawn(id, { position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, animation = true } = {}) {
    const asset = await this.assets.acquire(id);
    const object = asset.object;
    object.position.set(position[0], position[1], position[2]);
    object.rotation.set(rotation[0], rotation[1], rotation[2]);
    if (Array.isArray(scale)) object.scale.set(scale[0], scale[1], scale[2]);
    else object.scale.setScalar(scale);
    // glTF has no castShadow/receiveShadow flags; restore the source intent.
    object.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    this.scene.add(object);

    let mixer = null;
    if (animation && asset.animations.length > 0) {
      mixer = new THREE.AnimationMixer(object);
      for (const clip of asset.animations) mixer.clipAction(clip).play();
      this.mixers.add(mixer);
    }
    const record = { id, object, mixer, asset };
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
    this.instances = this.instances.filter((item) => item !== record);
  }

  clear() {
    for (const record of [...this.instances]) this.release(record);
  }

  start({ update } = {}) {
    if (this.running) return this;
    this.running = true;
    this.update = update ?? null;
    this.clock.start();
    const loop = () => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(loop);
      const dt = Math.min(this.clock.getDelta(), 0.1);
      const elapsed = this.clock.elapsedTime;
      for (const mixer of this.mixers) mixer.update(dt);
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
