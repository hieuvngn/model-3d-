# Cloudflare R2 — cấu trúc, manifest, CDN, versioning

## 1. Cấu trúc bucket

```text
s3://wenji-assets/
  wenji/
    manifest.json                              # con trỏ “latest”, cache 60 s
    manifests/
      v1-93fd90b266.json                       # manifest bất biến theo version
    v1/
      env-table-set.2e5b66a3.glb               # hash trong tên → immutable
      env-flower-pot.d07435b4.glb
      env-awning-stripe.799b1cfe.glb
      ...
```

- `v1/` là **schema/version namespace**; đổi cấu trúc → `v2/`.
- Tên file chứa 8 ký tự SHA-256; nội dung đổi → tên đổi.
- `manifest.json` là con trỏ; `manifests/<version>.json` giữ lịch sử để rollback.
- Không có URL tuyệt đối trong game logic; `manifest.baseUrl` + `url` tương đối.

## 2. Manifest mẫu

```json
{
  "schemaVersion": 1,
  "version": "v1-93fd90b266",
  "baseUrl": "https://assets.wenji.app/wenji",
  "assets": {
    "env/table-set": {
      "url": "v1/env-table-set.2e5b66a3.glb",
      "bytes": 30464,
      "sha256": "2e5b66a3…",
      "category": "static",
      "animations": [],
      "stats": { "drawCalls": 7, "triangles": 1184, "materials": 7, "textures": 0 }
    },
    "env/flower-pot": {
      "url": "v1/env-flower-pot.d07435b4.glb",
      "bytes": 27240,
      "sha256": "d07435b4…",
      "category": "animated",
      "animations": [{ "name": "Idle", "duration": 5.71199, "tracks": 7 }],
      "stats": { "drawCalls": 18, "triangles": 3032, "materials": 8, "textures": 0 }
    }
  },
  "games": {
    "night-market": {
      "title": "Chợ Đêm Giấy",
      "shared": ["env/table-set", "env/stool-stack", "env/trash-bin", "env/flower-pot"],
      "levels": {
        "stall-row": { "assets": ["env/awning-stripe"] },
        "courtyard": { "assets": [] }
      }
    }
  }
}
```

`runtime/src/manifest.js` validate schema, resolve URL và cung cấp `sharedAssets`, `levelAssets`, `assetsForLevel`.

## 3. Build + publish

```bash
# 1) Build asset (đã chạy trong pipeline)
npm run assets:bake
npm run assets:optimize
npm run assets:verify
npm run assets:manifest

# 2) Kiểm tra manifest/R2 không upload
ASSET_PUBLIC_BASE_URL=https://assets.wenji.app/wenji \
R2_BUCKET=wenji-assets \
R2_PREFIX=wenji \
node tools/publish-r2.mjs --dry-run

# 3) Upload
export R2_ACCOUNT_ID=...
export R2_ACCESS_KEY_ID=...
export R2_SECRET_ACCESS_KEY=...
export R2_BUCKET=wenji-assets
export R2_PREFIX=wenji
export ASSET_PUBLIC_BASE_URL=https://assets.wenji.app/wenji
node tools/publish-r2.mjs
```

`publish-r2.mjs` kiểm tra hash file khớp manifest trước khi upload, set `Content-Type`, `Cache-Control`, metadata `sha256`/`asset`, và upload cả manifest versioned lẫn `manifest.json`.

## 4. Tạo bucket + custom domain

1. Cloudflare Dashboard → R2 → **Create bucket** `wenji-assets`.
2. Bucket → Settings → **Public access** → Custom domain: `assets.wenji.app`.
3. Tạo API token R2 (Object Read & Write) cho CI; lưu vào secret.
4. (Tuỳ chọn) Bật **Cloudflare Cache** cho hostname `assets.wenji.app`.

## 5. Cache policy

| Đường dẫn | Cache-Control gửi từ R2 | Cloudflare Edge | Ghi chú |
|---|---|---|---|
| `/wenji/v1/*.glb` | `public, max-age=31536000, immutable` | Cache 1 năm | Tên có hash |
| `/wenji/manifests/*.json` | `public, max-age=31536000, immutable` | Cache 1 năm | Versioned |
| `/wenji/manifest.json` | `public, max-age=60, must-revalidate` | Cache 60 s | Con trỏ latest |

- Không dùng query string làm cache key cho asset; version nằm trong path.
- Runtime vẫn thêm `?v=<sha256 12>` để tránh cache cũ khi URL bị tái sử dụng; Cloudflare nên bỏ qua query khi cache key nếu muốn tối đa hit rate.
- Bật Brotli cho JSON; GLB đã nén, không cần nén thêm (Cloudflare có thể bỏ qua).

## 6. CORS

Asset fetch từ browser qua `fetch`, nên bucket cần CORS cho origin app:

```json
[
  {
    "AllowedOrigins": [
      "https://wenji.app",
      "https://app.local.test"
    ],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["Content-Length", "ETag"],
    "MaxAgeSeconds": 86400
  }
]
```

Nếu app và CDN cùng origin (reverse proxy `/assets/*`) thì không cần CORS.

## 7. Versioning và rollback

- Mỗi build sinh `version = v1-<hash>`; file mới không ghi đè file cũ.
- `manifests/<version>.json` giữ nguyên.
- Rollback: upload lại manifest cũ thành `manifest.json`:

```bash
aws s3 cp \
  s3://wenji-assets/wenji/manifests/v1-OLD.json \
  s3://wenji-assets/wenji/manifest.json \
  --endpoint-url https://<account>.r2.cloudflarestorage.com \
  --cache-control 'public, max-age=60, must-revalidate' \
  --content-type 'application/json; charset=utf-8'
```

- Client đang mở game vẫn dùng URL đã tải; manifest mới chỉ ảnh hưởng lần mở sau.
- Không xoá asset cũ ngay; giữ ít nhất 2 version để rollback.

## 8. CI gợi ý

```yaml
- run: npm --prefix tools ci
- run: npm run assets:bake && npm run assets:optimize && npm run assets:verify && npm run assets:manifest
- run: node tools/publish-r2.mjs
  env:
    R2_ACCOUNT_ID: ${{ secrets.R2_ACCOUNT_ID }}
    R2_ACCESS_KEY_ID: ${{ secrets.R2_ACCESS_KEY_ID }}
    R2_SECRET_ACCESS_KEY: ${{ secrets.R2_SECRET_ACCESS_KEY }}
    R2_BUCKET: wenji-assets
    R2_PREFIX: wenji
    ASSET_PUBLIC_BASE_URL: https://assets.wenji.app/wenji
```

Trong Next.js production:

```bash
NEXT_PUBLIC_ASSET_BASE_URL=https://assets.wenji.app/wenji
NEXT_PUBLIC_ASSET_MANIFEST_URL=https://assets.wenji.app/wenji/manifest.json
```

## 9. Kiểm tra sau deploy

```bash
curl -sI https://assets.wenji.app/wenji/manifest.json | grep -i 'cache-control\|content-type'
curl -sI https://assets.wenji.app/wenji/v1/env-table-set.<hash>.glb | grep -i 'cache-control\|content-type\|etag'
```

Kỳ vọng: manifest `max-age=60, must-revalidate`; GLB `max-age=31536000, immutable`, `Content-Type: model/gltf-binary`.
