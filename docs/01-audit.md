# Báo cáo audit — thư viện model Three.js

## 1. Hiện trạng thực tế

Thư mục này **không phải** app Next.js của Wenji. Nó là thư viện model procedural đứng riêng:

- 62 file JS trong `models/`, nạp bằng `<script>` cổ điển, Three.js **r149** từ CDN.
- 2 template HTML: `all_model_template.html` (rừng) và `market_template.html` (chợ đêm).
- Không có `package.json`, bundler, framework hay consumer Next.js nào trong repo.
- Toàn bộ model dựng bằng `PM.createKit()` + hình học Three.js; không có file GLB/GLTF, không có skeleton, không có AnimationClip.

Vì vậy phần “Next.js integration” được triển khai như một package runtime độc lập + app demo Next.js 16 trong `apps/launcher-demo/`, có thể copy nguyên vào app Wenji thật mà không đổi kiến trúc hiện tại. Các model gốc **không bị sửa, không bị xoá**.

Số liệu audit lấy từ 77 fixture đại diện cho toàn bộ họ model:

| Chỉ số | Giá trị |
|---|---:|
| File model | 62 |
| JS nguồn | 225,863 B |
| Fixture chạy được | 77/77 |
| Draw call (tổng fixture) | 3,222 |
| Triangle | 413,309 |
| Material | 1,371 (kit riêng cho từng fixture) |
| Texture | 49 |
| Callback `onFrame` | 92 |

Chi tiết từng fixture: `reports/audit.md`, `reports/audit.json`.

## 2. Đặc điểm kỹ thuật ảnh hưởng chuyển đổi

| Đặc điểm | Nơi xuất hiện | Hệ quả |
|---|---|---|
| Hình học procedural, tham số hoá | Tất cả model | Một file JS sinh vô hạn biến thể; GLB chỉ đại diện một biến thể đã bake |
| Animation bằng closure `onFrame(t)` | 92 callback | Không phải skeletal/AnimationClip; muốn giữ phải bake keyframe hoặc giữ JS |
| Nhiều tần số khác nhau trong cùng model | Nhân vật, động vật, sạp, xe, đèn | Không có chu kỳ chung ngắn → bake loop sẽ sai lệch hoặc rất dài |
| Material/light/sprite animation | `env-gate`, `env-plaza`, `env-utility`, `house-*`, `env-signs`, `waterfall` | glTF node animation không biểu diễn được opacity/intensity/color |
| `InstancedMesh` | cỏ, hoa, lá liễu, gạch đường | GLTFExporter r149 không hỗ trợ; phải expand (nổ draw call) hoặc giữ JS |
| `onBeforeCompile` (gió) | `flora.windy()` | Custom shader không nằm trong GLB; mất hiệu ứng nếu không re-apply |
| Texture vẽ bằng canvas + chữ Hán | `env-common.js`, biển hiệu, bản đồ | Chỉ bake được với font trong môi trường build; mất khả năng đổi text runtime |
| RNG có seed + thứ tự gọi | `core.js` | Mỗi lần bake là một biến thể cố định; không thay thế được generator |

## 3. Phân loại

### A. Static — bake được, đã chuyển

Không có `onFrame`, không instancing/shader/sprite, hình học bất biến sau khi dựng:

| Model | Ghi chú |
|---|---|
| `PM.trashBin` | Đã bake `env/trash-bin` |
| `PM.envTableSet` | Đã bake `env/table-set` |
| `PM.envStoolStack` | Đã bake `env/stool-stack` |

Ứng viên static chưa chuyển: `PM.wireRun`, `PM.lilyPad`, `PM.lotus`, `PM.duck` (một con vịt tĩnh; `PM.ducks` mới là AI bơi vòng).

### B. Animated — animation chỉ đổi transform, có chu kỳ chính xác

Bake được thành glTF animation clip nếu mọi callback là hàm sin/cos có cùng chu kỳ và không chạm material/light/sprite:

| Model | Chu kỳ | Trạng thái |
|---|---|---|
| `PM.flowerPot` | `2π / 1.1 ≈ 5.712 s` | Đã bake, 7 track |
| `PM.awning` | `2π / 1.25 ≈ 5.027 s` | Đã bake, 1 track |
| `PM.planter` | `2π / 0.8` | Ứng viên |
| `PM.wayfinding` | `2π / 0.7` | Ứng viên (kèm texture chữ) |
| `PM.marketMap` | `2π / 0.7` | Ứng viên (kèm texture bản đồ) |
| `PM.ledStrip` | `2π / 5.2` | Ứng viên (scale bóng, không đổi material) |

`PM.awning` có sprite quầng sáng bị loại khi export; runtime có thể gắn lại glow sprite nếu cần. Metadata bake ghi rõ số sprite/instanced đã bỏ.

### C. Animated nhưng không biểu diễn được đầy đủ bằng glTF

Giữ JS:

- Nhân vật (`aoDai`, vendor, player, shopper…): nhiều tần số + trạng thái gameplay (`walkState`, `kind`), blink, random phase.
- Động vật (`strayCat`, `pigeon`, `frog`, `deer`…): nhiều tần số, AI bơi/vỗ cánh.
- `envGate`, `envPlaza`, `envUtilityPole`, `neonSign`: đổi intensity/opacity/color.
- `houseStilt`, `houseTiled`, `houseHut`: opacity quầng sáng + smoke/lantern.
- `envAlley`: hai tần số 0.9/1.1 → chu kỳ chung ≈ 62.8 s; không đáng bake.
- `waterfall`: particle/opacity animation.

### D. Procedural — phải giữ JS

- Cây/cỏ/hoa/undergrowth: `InstancedMesh`, custom wind shader, RNG.
- `street`: `InstancedMesh` gạch + ổ gà.
- `shopfront` / `shopInterior`: texture canvas theo `kind`, ẩn/hiện nội thất theo camera.
- `envStall*`, `foodCart`: 4 biến thể + animation nhiều tần số + material glow.
- Biển hiệu `neonSign`, `ledStrip`, `wayfinding`: text canvas runtime.
- Nhân vật/động vật AI, `player` tuỳ biến, `ducks`, `butterflies`.

## 4. Quy tắc chuyển đổi đã dùng

1. **Không sửa model gốc.** Pipeline chỉ đọc `models/*.js`.
2. **Bake một biến thể cụ thể** bằng fixture trong `tools/fixtures.mjs`.
3. **Collapse static geometry**: bake world transform vào vertex, gom về một group → `join` của gltf-transform gộp theo material.
4. **Flat shading được bake vào normal** (glTF không có cờ `flatShading`).
5. **Phong → PBR**: `metalness=0`, `roughness=0.9`, giữ color/emissive/map/side/vertexColors. MeshBasic giữ unlit extension.
6. **Animated chỉ bake khi**: mọi track là position/quaternion/scale, chu kỳ đóng chính xác, không đổi material/light. Nếu vi phạm → từ chối bake.
7. **Sprite/InstancedMesh không được export**: đếm, bỏ, ghi vào metadata; không giả vờ giữ nguyên.
8. **Texture canvas** được nhúng vào GLB và nén WebP ở bước optimize.

## 5. Kết quả pilot

5 model: 3 static + 2 animated. Tất cả đều:

- Giữ số triangle (396 / 1,184 / 768 / 3,032 / 956).
- Bounding box khớp trong sai số ≤ 0.0001 m (trừ quantization).
- Material color khớp chính xác 100%.
- Animation khớp transform trong sai số ≤ 0.0006 (quaternion component).
- Không mất file gốc.

Báo cáo: `reports/verify.json`, `reports/bake.json`, `reports/optimize.json`.

## 6. Rủi ro / việc còn lại

- Chưa chuyển toàn bộ 62 file; mới có 5 mẫu đại diện theo đúng yêu cầu “kiểm chứng trước khi triển khai ồ ạt”.
- Model animated nhiều tần số vẫn chạy JS; nếu muốn GLB cho nhân vật cần refactor thành rig + clip hoặc chấp nhận loop gần đúng.
- WebP chỉ giảm transfer; VRAM vẫn RGBA sau decode. Muốn giảm VRAM cần KTX2/Basis (chưa tích hợp encoder trong môi trường này).
- PBR thay Phong làm màu sắc thay đổi nhẹ dưới cùng ánh sáng; demo đã chỉnh lighting theo template gốc.
