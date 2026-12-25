# Next.js integration — lazy, manifest-driven

## 1. Nguyên tắc

- Launcher **không** import `three`, `AssetManager`, `GameEngine` hay manifest.
- Chỉ khi route game được mở, client mới `import('@wenji/three-assets/boot')`.
- Boot đọc manifest, tải asset dùng chung trước, rồi asset riêng của level.
- Game logic là module riêng (`runtime/src/games/<game>/index.js`), engine dùng chung.
- Không dùng React Three Fiber.

## 2. Route mẫu trong app demo

```text
apps/launcher-demo/app/
  page.js                        # launcher tĩnh, chỉ import catalog
  play/[game]/page.js            # server component, validate game id
  play/[game]/play-client.jsx    # 'use client', dynamic import trong useEffect
```

`page.js`:

```js
import { GAMES, getGame } from '@wenji/three-assets/catalog';
```

`play-client.jsx`:

```js
'use client';
useEffect(() => {
  let app;
  (async () => {
    const { startGame } = await import('@wenji/three-assets/boot');
    app = await startGame({
      canvas: canvasRef.current,
      gameId: game.id,
      levelId: level,
      manifestUrl: process.env.NEXT_PUBLIC_ASSET_MANIFEST_URL || '/assets/manifest.json',
      assetBaseUrl: process.env.NEXT_PUBLIC_ASSET_BASE_URL || '/assets',
      onProgress: ...,
      onReady: ({ engine, game }) => ...,
    });
  })();
  return () => app?.stop();
}, [game.id]);
```

`startGame` nhận `canvas` và trả `{ engine, game, assets, stats, stop }`. Không có URL model nào trong game logic.

## 3. Bằng chứng bundle

Build production (`next build`, Turbopack):

| Chunk | Kích thước | Gzip | Khi nào tải |
|---|---:|---:|---|
| Launcher initial | 466,705 B | — | `/` |
| Play initial | 469,514 B | — | `/play/night-market` |
| `3o6epvgsbzbpn.js` (three) | 474,791 B | 119,640 B | sau khi mở play |
| `08ykna-62x9oq.js` (loader + runtime + game) | 84,484 B | 25,166 B | sau khi mở play |
| `1jmzvrod9s96u.js` (play wrapper) | 10,680 B | 4,502 B | play initial |

Đo bằng Chromium (production, cache tắt):

- `/` → **0** request `manifest.json`/`.glb`; **không** tải chunk three.
- `/play/night-market` → manifest + 5 GLB; 99 draw call, 14,018 triangle, 9 instance.
- Cold start production localhost: **≈ 0.8–1.0 s** tới khi HUD sẵn sàng; tổng transfer asset **≈ 48 KB** (gzip).
- Chuyển level `stall-row → courtyard`: **0** request mới (asset dùng chung được pin).
- Quay lại `stall-row`: chỉ tải lại `awning-stripe` (asset riêng của level đã bị dispose); 4 asset shared không tải lại.

## 4. AssetManager

`runtime/src/asset-manager.js`:

| Tính năng | Cách làm |
|---|---|
| Lazy | `load(id)` chỉ gọi khi `preload`/`acquire` |
| Preload | `preload(ids)` tải song song, báo `{completed,total,ratio}` |
| Cache | `Map<assetId, entry>`; một entry chứa `gltf.scene` làm template |
| Chống tải trùng | `inflight: Map<id, Promise>` |
| Reference counting | `acquire` +1, `release` -1, về 0 thì dispose |
| Pin shared asset | `pin`/`unpin` giữ cache qua level switch |
| Clone instance | `SkeletonUtils.clone` — chia sẻ geometry/material/texture |
| Dispose | geometry, material, texture, light; set + `dispose()` |
| Progress | đọc stream, `content-length` hoặc `manifest.bytes` |
| Retry | exponential backoff, mặc định 2 lần; lỗi typed `AssetLoadError` |
| URL | manifest-relative + baseUrl + `?v=<sha256>`; không hardcode host |

### Ví dụ

```js
const assets = await AssetManager.fromManifestUrl('/assets/manifest.json', {
  baseUrl: '/assets',
});
await assets.preload(['env/table-set', 'env/flower-pot']);
const { object, animations } = await assets.acquire('env/flower-pot');
scene.add(object);
// ...
assets.release('env/flower-pot');
```

## 5. Game engine / game logic

`GameEngine` chỉ quản lý:

- `WebGLRenderer`, scene, camera, resize, lighting, vòng lặp RAF.
- `spawn(id, transform)` → `AssetManager.acquire`, gắn `AnimationMixer`, thêm vào scene.
- `release`, `clear`, `preload`, `stats` (draw call/triangle/texture).
- Không biết luật chơi, không biết tên level.

Game module:

```js
export async function createGame({ engine, levelId }) {
  const manifest = engine.assets.manifest;
  await engine.assets.pin(manifest.sharedAssets('night-market'));
  await engine.preload(manifest.assetsForLevel('night-market', levelId));
  await engine.spawn('env/table-set', { position: [0, 0, 0] });
  return { update(dt) {}, dispose() {} };
}
```

Thêm game mới:

1. Tạo `runtime/src/games/<id>/index.js` export `createGame`.
2. Thêm vào `runtime/src/games/registry.js` bằng dynamic import tĩnh.
3. Thêm metadata vào `runtime/src/catalog.js` (không import three).
4. Thêm entry `games.<id>` vào `tools/game-manifest.config.mjs`.

## 6. Env

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `NEXT_PUBLIC_ASSET_BASE_URL` | `/assets` | Gốc URL asset (local hoặc CDN R2) |
| `NEXT_PUBLIC_ASSET_MANIFEST_URL` | `/assets/manifest.json` | URL manifest; có thể trỏ CDN |
| `ASSET_PUBLIC_BASE_URL` | `/assets` | Dùng lúc build manifest / publish R2 |

Trong app Wenji thật, giữ nguyên route hiện tại và chỉ thêm một route game; không cần đổi kiến trúc auth/API.

## 7. Khi mount/unmount

- `engine.stop()` huỷ RAF.
- `engine.dispose()` clear instance, `controls.dispose`, `ResizeObserver.disconnect`, `assets.disposeAll()`, `renderer.dispose()`.
- `release` dừng mixer và `uncacheRoot` trước khi trả asset.
- Nếu chuyển level, `engine.clear()` trả hết instance; shared asset vẫn nằm trong cache nhờ pin.
