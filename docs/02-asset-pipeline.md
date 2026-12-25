# Pipeline JS → GLB → Meshopt/WebP

## 1. Cấu trúc

```text
models/                     # NGUỒN GỐC — không sửa
tools/
  audit.mjs                 # audit tĩnh + đo runtime 77 fixture
  fixtures.mjs              # danh sách model đem bake
  bake.mjs                  # JS procedural → GLB thô (GLTFExporter)
  optimize.mjs              # gltf-transform: dedup/prune/join/resample/WebP/Meshopt
  verify.mjs                # so sánh triangle, bbox, material, animation
  benchmark.mjs             # đo build/parse/heap/geometry/draw call
  build-manifest.mjs        # manifest + bản sao CDN/public
  publish-r2.mjs            # upload R2 (S3 API), cache header, versioning
  lib/                      # headless canvas, loader, bake helpers
assets/
  raw/                      # GLB thô + meta.json
  optimized/                # GLB đã nén — nguồn phát hành
  cdn/                      # bản sao có tên hash để upload
  manifest.json             # manifest mẫu
runtime/
  src/asset-manager.js      # cache, refcount, dispose, retry, progress
  src/manifest.js           # schema + resolve URL
  src/engine.js             # renderer/scene/camera/loop
  src/boot.js               # entry động cho Next.js
  src/games/night-market/   # game logic mẫu
apps/launcher-demo/         # Next.js 16 chứng minh lazy load
reports/                    # số liệu sinh tự động
docs/
```

## 2. Chạy lại toàn bộ

```bash
# Cài dependency của app/runtime + pipeline (three r149, gltf-transform, sharp, canvas)
npm install
npm --prefix tools install

npm run assets:audit       # → reports/audit.{json,md}
npm run assets:bake        # → assets/raw/*.glb + reports/bake.json
npm run assets:optimize    # → assets/optimized/*.glb + reports/optimize.json
npm run assets:verify      # → reports/verify.json, exit 1 nếu lệch
npm run assets:benchmark   # → reports/benchmark.json, reports/performance.md
npm run assets:manifest    # → assets/manifest.json + public/assets
npm test                   # 10 test runtime (cache/refcount/retry/dispose/manifest)
```

`assets:bake` chỉ bake các mục trong `bakeFixtures` (`tools/fixtures.mjs`). Đây là batch có chủ đích: thêm model = thêm một mục fixture, không sửa model gốc.

## 3. Bake hoạt động thế nào

```mermaid
flowchart LR
  A[models/*.js] --> B[createKit + fixture]
  B --> C{static?}
  C -->|có| D[collapse geometry\nbake world transform]
  C -->|không| E[onFrame exact loop?]
  E -->|không| X[giữ procedural]
  E -->|có| F[sample 30 Hz\nAnimationClip]
  D --> G[flat normals\nPhong → PBR]
  F --> G
  G --> H[GLTFExporter\nGLB + KHR_lights/unlit]
  H --> I[gltf-transform]
  I --> J[dedup/prune/flatten/join]
  J --> K[resample + WebP]
  K --> L[quantize + Meshopt\nEXT_meshopt_compression]
  L --> M[assets/optimized/*.glb]
```

### Static

`collapseStaticGeometry()` lấy `rootInv × mesh.matrixWorld`, áp vào bản clone geometry, đưa mọi mesh static về một group ở gốc. Nhờ vậy `join()` gộp được tất cả primitive cùng material:

- `env/table-set`: 46 → 7 draw call.
- `env/stool-stack`: 30 → 4.
- `env/trash-bin`: 12 → 7.

### Animated

- Chỉ chấp nhận callback đổi `position/quaternion/scale`.
- Kiểm tra material/emissive/opacity/light intensity không đổi; nếu đổi → throw.
- Kiểm tra loop đóng tại `t = duration`.
- Sample 30 Hz, tạo `VectorKeyframeTrack` / `QuaternionKeyframeTrack`, xuất bằng `GLTFExporter` (`animations` option).
- `gltf-transform` `resample` giảm keyframe thừa.

### Vật liệu / shading

- `MeshPhongMaterial` → `MeshStandardMaterial` (`metalness=0`, `roughness=0.9`), giữ `color`, `emissive`, `map`, `side`, `vertexColors`, `alphaTest`.
- `MeshBasicMaterial` giữ nguyên → exporter ghi `KHR_materials_unlit`.
- `flatShading` được bake bằng `toNonIndexed()` + `computeVertexNormals()`; không thể giữ cờ material trong glTF.
- Sprite và PointLight: PointLight được export (`KHR_lights_punctual`); sprite bị loại và ghi vào `meta.removed.sprites`.

## 4. Optimize

`optimize.mjs` chạy trên từng GLB:

```js
await doc.transform(
  dedup(),
  prune(),
  flatten(),
  join({ keepNamed: true }),
  resample({ tolerance: 1e-4 }),
  textureCompress({ encoder: sharp, targetFormat: 'webp', quality: 82 }),
  meshopt({ encoder: MeshoptEncoder, level: 'high' }),
  reorder({ encoder: MeshoptEncoder }),
  prune(),
);
```

- `join` chỉ gộp khi không có animation channel trỏ vào node.
- Meshopt dùng `EXT_meshopt_compression` + `KHR_mesh_quantization`; runtime phải set `MeshoptDecoder`.
- Texture canvas được nén WebP (`EXT_texture_webp`). WebP giảm transfer; GPU vẫn giải mã RGBA. KTX2 là bước tiếp theo nếu cần giảm VRAM.
- File xuất ra có tên hash ở manifest, không ghi đè file cũ.

## 5. Verify

`verify.mjs` chạy cho từng asset:

- Đếm triangle nguồn vs GLB.
- Tính bounding box **theo vertex world** (không dùng AABB của geometry đã quay, vì sẽ overestimate).
- So sánh material color set.
- Với animated: load GLB, chạy `AnimationMixer.setTime(1.7)`, so transform node với source `onFrame(1.7)`.

Kết quả hiện tại: **5/5 PASS**. Ngưỡng: bbox < 0.02 m, animation delta < 1e-3, triangle khớp tuyệt đối.

## 6. Thêm một asset mới

1. Thêm fixture vào `bakeFixtures`:

```js
{
  id: 'env/planter',
  file: 'env-props.js',
  category: 'animated',
  duration: (2 * Math.PI) / 0.8, // phải là bội chung chính xác
  sampleHz: 30,
  invoke: (PM, k) => PM.planter(k, { x: 0, z: 0, yaw: 0 }),
}
```

2. Chạy `assets:bake`, `assets:optimize`, `assets:verify`.
3. Thêm ID vào `tools/game-manifest.config.mjs` (shared hoặc level).
4. Chạy `assets:manifest`, cập nhật game logic nếu cần đặt model.

Nếu `verify` fail vì animation loop: giữ model procedural, đừng hạ ngưỡng.

## 7. Metadata

Mỗi GLB thô có `<name>.meta.json`:

```json
{
  "id": "env/flower-pot",
  "category": "animated",
  "sourceStats": { "meshes": 45, "triangles": 3032, "frames": 1 },
  "exportedStats": { "meshes": 45, "materials": 8 },
  "removed": { "sprites": 0, "instanced": 0 },
  "animation": { "name": "Idle", "duration": 5.71199, "tracks": 7, "keys": 172 },
  "sha256": "…"
}
```

Manifest chỉ chứa thông tin runtime cần: URL tương đối, bytes, hash, animation, draw call/triangle ước tính.
