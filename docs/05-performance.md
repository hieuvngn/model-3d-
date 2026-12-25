# Báo cáo hiệu năng — trước và sau

Số liệu sinh bởi `tools/benchmark.mjs`, `tools/optimize.mjs`, `tools/verify.mjs` và đo browser trên bản production.

## 1. Kích thước GLB

| Asset | GLB thô | GLB tối ưu | Giảm | Draw call (nguồn → tối ưu) |
|---|---:|---:|---:|---:|
| `env/trash-bin` | 49,648 B | 16,880 B | 66.0% | 12 → 7 |
| `env/table-set` | 153,828 B | 30,464 B | 80.2% | 46 → 7 |
| `env/stool-stack` | 100,096 B | 19,312 B | 80.7% | 30 → 4 |
| `env/flower-pot` | 361,544 B | 27,240 B | 92.5% | 45 → 18 |
| `env/awning-stripe` | 117,680 B | 31,052 B | 73.6% | 27 → 9 |
| **Tổng** | **782,796 B** | **124,948 B** | **84.0%** | **160 → 45** |

- Gzip tổng GLB tối ưu: **45,505 B**.
- Brotli: **39,267 B**.
- Triangle không đổi: 396 / 1,184 / 768 / 3,032 / 956.
- Draw call giảm 71.9% nhờ collapse static geometry + `join` theo material.

## 2. Thời gian build/parse và bộ nhớ

Mỗi dòng chạy trong process Node riêng, `--expose-gc`; source = `prepareFixture()` + build, GLB = đọc file + `GLTFLoader.parseAsync` (giải mã Meshopt).

| Asset | Source build | GLB parse | Heap source → GLB | Geometry buffer source → GLB |
|---|---:|---:|---:|---:|
| `env/trash-bin` | 22.60 ms | 6.27 ms | 886 → 318 KB | 37.1 → 16.2 KB |
| `env/table-set` | 17.54 ms | 6.25 ms | 1,084 → 319 KB | 111.0 → 48.6 KB |
| `env/stool-stack` | 19.67 ms | 5.76 ms | 940 → 240 KB | 72.0 → 31.5 KB |
| `env/flower-pot` | 20.26 ms | 8.00 ms | 1,052 → 477 KB | 284.3 → 25.9 KB |
| `env/awning-stripe` | 21.08 ms | 52.00 ms | 1,062 → 3,039 KB | 86.7 → 38.1 KB |
| **Tổng** | **101.2 ms** | **78.3 ms** | **5,024 → 4,393 KB** | **591.1 → 160.3 KB** |

Ghi chú:

- Heap delta **không** phải VRAM; nó là JS heap của scene sau dựng/parse. Con số source thấp hơn nhiều so với tổng thư viện vì chỉ một fixture được dựng.
- Awning parse chậm và heap cao trong Node vì WebP decode bằng shim `createImageBitmap`/`Image` 1×1; browser thật giải mã native. Đo browser production: toàn bộ 5 asset + manifest mất **≈ 0.8–1.0 s** cold start trên localhost (dao động theo lần đo).
- Geometry buffer giảm 73% nhờ Meshopt quantization và gộp primitive.

## 3. Bundle Next.js

`next build` (Next 16.5, Turbopack), app demo:

| Chunk | Uncompressed | Gzip | Tải ở đâu |
|---|---:|---:|---|
| Launcher initial | 466,705 B | — | `/` |
| Play initial | 469,514 B | — | `/play/night-market` |
| three core (lazy) | 474,791 B | 119,640 B | chỉ sau khi mở game |
| loader + runtime + game (lazy) | 84,484 B | 25,166 B | chỉ sau khi mở game |
| play wrapper | 10,680 B | 4,502 B | play initial |

Kiểm chứng bằng Chromium production, cache tắt:

- `/` không request `manifest.json`, không request `.glb`, không tải chunk three.
- `/play/night-market` tải manifest + 5 GLB; HUD báo **99 draw call, 14,018 triangle, 9 asset, 3 texture**.
- Tổng transfer asset thực tế (gzip) ≈ **48 KB**.
- `usedJSHeapSize` sau khi ready ≈ **23.7 MB** cho toàn bộ trang (Next + React + three + scene).

## 4. Trước/sau ở cấp thư viện

| Chỉ số | Trước (procedural) | Sau (5 asset GLB) |
|---|---|---|
| Nguồn model | 62 file JS, 225,863 B | 5 GLB, 124,948 B (+ JS gốc vẫn giữ) |
| Draw call (5 asset, 1 instance) | 160 | 45 |
| Geometry buffer | 591.1 KB | 160.3 KB |
| Animation | 92 closure `onFrame` | 2 exact-loop clip cho 2 asset |
| Tải khi vào launcher | Toàn bộ thư viện nếu nạp `<script>` | 0 asset |

**Không** tuyên bố giảm 84% cho toàn thư viện: con số 84% chỉ đúng cho 5 GLB pilot. 57 fixture còn lại vẫn procedural và chưa được chuyển; xem lý do trong `docs/01-audit.md`.

## 5. Ảnh demo

Ảnh chụp cảnh GLB trong demo: `reports/demo-play.png` (9 instance, 99 draw call).

## 6. WebP vs KTX2

- WebP: transfer giảm mạnh (awning 2 texture 128×128 → ~2.3 KB trong GLB), nhưng GPU vẫn nhận RGBA sau decode.
- KTX2/Basis: cần encoder + `KTX2Loader` + transcoder; giảm cả VRAM. Chưa tích hợp vì môi trường hiện tại không có encoder KTX2; pipeline đã tách bước `textureCompress` để thay bằng KTX2 khi cần.
- Với texture nhỏ 128×128 và chỉ 2 texture, WebP là lựa chọn đủ tốt cho pilot.

## 7. Draw call trong demo

9 instance:

| Asset | Số instance | Draw call/instance | Tổng |
|---|---:|---:|---:|
| `env/table-set` | 2 | 7 | 14 |
| `env/stool-stack` | 1 | 4 | 4 |
| `env/trash-bin` | 2 | 7 | 14 |
| `env/flower-pot` | 3 | 18 | 54 |
| `env/awning-stripe` | 1 | 9 | 9 |
| ground/path (game logic) | — | — | 4 |
| **Tổng** | **9** | | **99** |

`env/flower-pot` vẫn 18 draw call vì 7 cụm hoa animated không thể gộp (mỗi cụm một track). Nếu chấp nhận mất animation, `join` sẽ gộp tiếp.
