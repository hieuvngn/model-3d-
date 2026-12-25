# Wenji 3D assets — tài liệu

| Tài liệu | Nội dung |
|---|---|
| [01-audit.md](01-audit.md) | Hiện trạng 62 file procedural, phân loại Static/Animated/Procedural, quyết định chuyển đổi |
| [02-asset-pipeline.md](02-asset-pipeline.md) | JS → GLB, collapse geometry, animation bake, gltf-transform, verify, manifest |
| [03-nextjs-integration.md](03-nextjs-integration.md) | Dynamic import, launcher không tải 3D, AssetManager, shared/level assets, số đo bundle |
| [04-cloudflare-r2.md](04-cloudflare-r2.md) | Cấu trúc bucket, manifest, cache, CORS, versioning, rollback, CI |
| [05-performance.md](05-performance.md) | Trước/sau: dung lượng, draw call, thời gian, bộ nhớ |

Báo cáo sinh tự động:

- `reports/audit.md` — 77 fixture, draw call/triangle/material/texture.
- `reports/bake.json` — metadata từng GLB thô.
- `reports/optimize.json` — kích thước trước/sau và draw call.
- `reports/verify.json` — đối chiếu triangle/bbox/material/animation.
- `reports/benchmark.json` — đo trong process riêng.
- `assets/manifest.json` — manifest mẫu phát hành.
