# Đêm Rừng Giấy & Chợ Đêm Giấy — danh mục model

Cảnh 3D giấy cắt dựng bằng Three.js r149 (CDN). Toàn bộ model là **thủ tục** (procedural),
không dùng asset ngoài. Mỗi model nằm trong một file riêng dưới `models/`, nhận `kit` làm
tham số đầu tiên nên có thể dựng lại ở scene/renderer khác.

## Hệ thống asset GLB + runtime (2026-12)

Thư mục này có thêm pipeline tối ưu asset và runtime dùng cho Wenji Next.js; **model gốc trong
`models/` không bị sửa**. Chỉ 5 model đại diện đã được bake sang GLB để kiểm chứng trước khi
mở rộng.

| Thành phần | Vị trí |
|---|---|
| Audit + phân loại | `docs/01-audit.md`, `reports/audit.md` |
| Pipeline JS → GLB → Meshopt/WebP | `docs/02-asset-pipeline.md`, `tools/` |
| AssetManager + engine + game mẫu | `runtime/src/`, `docs/03-nextjs-integration.md` |
| Next.js launcher/play demo | `apps/launcher-demo/` |
| Cloudflare R2 | `docs/04-cloudflare-r2.md`, `tools/publish-r2.mjs` |
| Hiệu năng trước/sau | `docs/05-performance.md`, `reports/benchmark.json` |

```bash
npm install                 # runtime + Next.js demo
npm --prefix tools install  # three/gltf-transform/sharp/canvas
npm run assets:audit && npm run assets:bake && npm run assets:optimize
npm run assets:verify && npm run assets:manifest && npm test
npm run build && npm start   # http://localhost:3100
```

Launcher không tải Three.js/manifest/GLB; chỉ route `/play/night-market` tải engine và asset.

## Chạy

Mở trực tiếp `all_model_template.html` (cảnh rừng) hoặc `market_template.html` (phố chợ đêm) —
file:// vẫn chạy vì dùng script cổ điển, không ES module. Muốn dùng `import` thì đổi sang
`<script type="module">` và serve qua HTTP.

Thứ tự nạp trong `all_model_template.html`: `three.min.js` → `core.js` → `person.js` → model
nhân vật → `flora.js` → model cây → model cỏ → model động vật → `index.js` (phải cuối cùng).

Thứ tự nạp trong `market_template.html`: `core.js` → `person.js` → `char-common.js` → 12 file
model nhân vật → `env-common.js` → 15 file `env-*.js` → `index.js`.

## Điều khiển

Trong `market_template.html`, bấm **Điều khiển** để nhập vai nhân vật với camera góc nhìn thứ 3:

- `WASD` hoặc phím mũi tên: đi; `Shift`: chạy.
- Kéo chuột: xoay camera quanh nhân vật; lăn chuột / pinch: zoom.
- `Esc` hoặc nút **Thoát**: rời chế độ điều khiển; nhân vật đứng lại tại chỗ.
- **Toàn cảnh**: xem cả vòng phố từ trên cao; bấm **Cận cảnh** để trở lại phố.
- **Đặt lại**: đưa camera về góc phố mặc định và nhân vật về điểm xuất phát.

Nhân vật có va chạm với sạp hàng, xe đẩy, bàn ghế, cột cổng, sân khấu và đi theo hợp các
lòng phố/ngõ. Camera tự thu ngắn khi bị vật cản phía sau. Animation đi bộ lấy từ `walkState`
do template cập nhật.

## Bản đồ

`market_template.html` là một vòng phố kín thay vì một đường thẳng:

- Phố chính `68 × 18` cũ (giữ nguyên cổng, sạp, quán, quảng trường).
- Phố Bắc và phố Nam: `80 × 14`, đặt tại `z = ±20`, nối hai đầu phố chính.
- Ngõ Đông và ngõ Tây: `60 × 14`, đặt tại `x = ±40.5`, nối phố Bắc với phố Nam.
- Vòng ngoài có thêm shopfront, sạp, xe đẩy, bàn ghế, đèn lồng, neon tên phố, cột điện,
  cây xanh và nhân vật; tất cả dựng lại từ các model có sẵn.
- Nội thất 3D của quán tự ẩn khi camera ở xa và thay bằng mặt nội thất canvas để giữ fps;
  vào gần hoặc bấm **Vào quán** thì phòng 3D hiện lại.

## Cấu trúc

```
all_model_template.html   scene rừng + camera + vòng lặp + bố cục
market_template.html      vòng phố: chợ chính, phố Bắc/Nam, ngõ Đông/Tây, quán có nội thất
models/
  core.js         kit: vật liệu, khối cơ bản, RNG, wind/time, onFrame
  flora.js        nguyên liệu thực vật (memoize theo kit)
  person.js       nền nhân vật + nón lá
  char-common.js  phụ kiện nhân vật dùng chung (tạp dề, quạt, ly, túi, mũ…)
  vendor-*.js     4 người bán hàng
  shopper.js      khách đi dạo / xem hàng / ăn uống
  street-musician.js · fortune-teller.js · rickshaw-puller.js
  player.js       người chơi: 3 base + mũ, túi, khăn
  stray-cat.js · stray-dog.js · pigeon.js
  env-common.js   nguyên liệu môi trường: texture bạt/chữ Hán, đèn lồng, dây, mái che
  env-shop-interior.js  phòng 3D sau mặt tiền quán
  env-*.js        15 model môi trường & kiến trúc chợ đêm
  index.js        PM.models / PM.plants / PM.creatures / PM.houses / PM.env
```

## Nhân vật — `PM.models.*`

| File | Hàm | Model |
|---|---|---|
| `person.js` | `PM.person(kit,x,z,yaw,s,{top,bottom,shoe,hair,skin,style})` | nền người: thân, đầu, tay chân, 4 kiểu tóc |
| `person.js` | `PM.nonLa(kit,head,y,tilt)` | nón lá |
| `char-common.js` | `PM.charKit(kit)` | nguyên liệu nhân vật: tạp dề, quạt, ly, bát, túi, mũ, kính, ghế, khay, quầng sáng |
| `ao-dai.js` | `PM.aoDai(kit,{x,z,yaw,s})` | cô gái áo dài đội nón lá, đi dạo |
| `angler.js` | `PM.angler(kit,{x,z,yaw,s})` | cậu bé câu cá (có phao, dây 3 điểm) |
| `lantern-girl.js` | `PM.lanternGirl(kit,{x,z,yaw,s})` | bé gái cầm đèn lồng, vẫy tay |
| `kite-boy.js` | `PM.kiteBoy(kit,{x,z,yaw,s})` | bé thả diều (diều + đuôi + dây) |
| `reader.js` | `PM.reader(kit,{x,z,yaw,s})` | ông cụ ngồi đọc sách, lật trang |
| `vendor-cake.js` | `PM.vendorCake(kit,{x,z,yaw,s})` | bà cụ bán bánh, bưng khay, quạt giấy |
| `vendor-skewer.js` | `PM.vendorSkewer(kit,{x,z,yaw,s})` | anh chàng nướng xiên, kẹp xiên + quạt lửa |
| `vendor-milktea.js` | `PM.vendorMilktea(kit,{x,z,yaw,s})` | cô gái bán trà sữa, lắc bình, giữ ly |
| `vendor-antique.js` | `PM.vendorAntique(kit,{x,z,yaw,s})` | ông chú bán đồ cổ, bàn gấp + kính lúp |
| `shopper.js` | `PM.shopper(kit,{x,z,yaw,s,kind})` | khách; `kind`: `walk / browse / eat` |
| `street-musician.js` | `PM.streetMusician(kit,{x,z,yaw,s})` | nhạc công kéo nhị, hộp tiền xu |
| `fortune-teller.js` | `PM.fortuneTeller(kit,{x,z,yaw,s})` | thầy bói, ống quẻ + quả cầu pha lê |
| `rickshaw-puller.js` | `PM.rickshawPuller(kit,{x,z,yaw,s})` | người kéo xe, xe kéo có mui + bánh |
| `player.js` | `PM.player(kit,{x,z,yaw,s,base,hat,bag,scarf,wave,walkState})` | người chơi; `base`: 0/1/2, phụ kiện mũ/túi/khăn; `walkState:{move,phase}` cho animation đi bộ |

## Cây cối — `PM.plants.*`

| File | Hàm | Model |
|---|---|---|
| `tree.js` | `PM.leafyTree(kit,x,z,s,palette)` | cây tán tròn (4 nhánh, 5 khối tán) |
| `tree.js` | `PM.willow(kit,x,z,s)` | liễu rủ (1300 lá dài) |
| `tree.js` | `PM.pine(kit,x,y,z,s)` | thông 5 tầng, 3 bảng màu |
| `tree.js` | `PM.GREEN` · `PM.PINK` | 2 bảng màu tán lá |
| `flamboyant.js` | `PM.flamboyant(kit,x,z,s)` | phượng vĩ (tán dẹt đỏ cam) |
| `palm.js` | `PM.palm(kit,x,z,s)` | dừa (17 khoanh thân cong) |
| `bamboo.js` | `PM.bamboo(kit,x,z,s)` | tre (11 culm có đốt) |
| `birch.js` | `PM.birch(kit,x,z,s)` | bạch dương (thân trắng vằn) |
| `banana.js` | `PM.banana(kit,x,z,s)` | chuối (buồng quả + hoa) |
| `bang.js` | `PM.bang(kit,x,z,s)` | bàng (3 tầng cành ngang, tán dẹt) |
| `grass.js` | `PM.grass(kit,{count,bare})` | cỏ 17k cọng, thưa ở `bare` |
| `flowers.js` | `PM.flowers(kit,{count,bare})` | hoa 3 lớp (cánh, nhị, cọng) |
| `fireflies.js` | `PM.fireflies(kit,{count})` | đom đóm additive |
| `petals.js` | `PM.petals(kit,{count,spots})` | cánh anh đào rơi |
| `undergrowth.js` | `PM.lau(kit,spots)` | cỏ lau + bông kem |
| `undergrowth.js` | `PM.nen(kit)` | cỏ nến sát bờ suối |
| `undergrowth.js` | `PM.duongXi(kit,spots)` | dương xỉ |
| `undergrowth.js` | `PM.baLa(kit,clovers)` | cỏ ba lá + hoa trắng |
| `undergrowth.js` | `PM.hong(kit,spots)` | cỏ hồng |

`flora.js` không phải model: `PM.flora(kit)` trả về nguyên liệu dùng chung
(`paint, sheet, frond, fan, discGeo, leafMat, canopy, limb, trunkMat, place, sway,
windy, scatter, leafStrip, plant, head`), memoize theo kit.

## Nhà — `PM.houses.*`

| File | Hàm | Model |
|---|---|---|
| `house.js` | `PM.houseKit(kit)` | nguyên liệu nhà: `box, gable, tiles, pyramid, pane, frame, smoke, halo` |
| `house-stilt.js` | `PM.houseStilt(kit,{x,z,s,yaw})` | nhà sàn 6 cột, mái lá 2 vạt, cầu thang |
| `house-tiled.js` | `PM.houseTiled(kit,{x,z,s,yaw})` | nhà mái ngói có gờ, ống khói nhả khói |
| `house-hut.js` | `PM.houseHut(kit,{x,z,s,yaw})` | lán lá mái chóp, đèn treo đung đưa |

## Môi trường & Kiến trúc — `PM.env.*`

Model mặt trước hướng **+z**, rộng theo trục x; `yaw` xoay cả cụm. Các hàm nhận
`{x,z,yaw,s}` chung, thêm tham số riêng ghi trong bảng.

| File | Hàm | Model |
|---|---|---|
| `env-common.js` | `PM.envKit(kit)` | nguyên liệu dùng chung: texture sọc/chữ Hán, đèn lồng đỏ, dây đèn, dây võng, mái che, khói; memoize |
| `env-gate.js` | `PM.envGate(kit,{x,z,yaw,s,text})` | cổng chợ paifang 4 cột, 3 tầng mái, biển 夜市, đèn lồng |
| `env-stalls.js` | `PM.envStall(kit,{kind})` | sạp hàng; `kind`: `food / souvenir / toy / clothes` |
| `env-stalls.js` | `PM.envStallRow(kit,{count,gap,kinds})` | dãy sạp xếp dọc trục x |
| `env-carts.js` | `PM.foodCart(kit,{kind})` | xe đẩy; `kind`: `skewer / bao / milktea / noodle` (vỉ than, xửng hấp, trà sữa, nồi mì) |
| `env-furniture.js` | `PM.envTableSet(kit,{...})` | bàn nhựa tròn + 4 ghế đẩu, bát/chai |
| `env-furniture.js` | `PM.envStoolStack(kit,{count})` | chồng ghế đẩu nhiều màu |
| `env-lanterns.js` | `PM.redLantern(kit,{x,y,z,s})` | đèn lồng đỏ đơn lẻ, có quầng, tùy chọn PointLight |
| `env-lanterns.js` | `PM.lanternString(kit,{a,b,count,sag,sizes})` | dây đèn lồng võng giữa hai điểm, nhiều cỡ |
| `env-signs.js` | `PM.neonSign(kit,{text,w,h,color,vertical,pole})` | biển neon chữ Hán ngang/dọc, viền ống neon, nhấp nháy |
| `env-signs.js` | `PM.ledStrip(kit,{w,count,color,color2,pole})` | dải bóng LED chạy đuổi |
| `env-utility.js` | `PM.utilityPole(kit,{h,transformer,light})` | cột bê tông, xà, sứ, biến áp, đèn đường |
| `env-utility.js` | `PM.wireRun(kit,{a,b,count,sag,drop})` | bó dây võng giữa hai đầu; `drop` thả dây xuống |
| `env-props.js` | `PM.trashBin(kit,{...})` | thùng rác nắp, bánh xe, túi giấy |
| `env-props.js` | `PM.planter(kit,{w,d,h,flowers})` | bồn cây bê tông + bụi lá/hoa |
| `env-props.js` | `PM.flowerPot(kit,{color,flower})` | chậu đất nung + cụm hoa nhỏ |
| `env-awning.js` | `PM.awning(kit,{w,d,h,kind,walls})` | mái che độc lập 4 cột + dây néo; `kind`: `stripe / tarp / plain` |
| `env-ground.js` | `PM.street(kit,{w,d,sidewalk,potholes})` | nền đường gạch (InstancedMesh), vỉa hè, lề, ổ gà, nắp cống |
| `env-alley.js` | `PM.alley(kit,{w,d,h})` | ngõ hẹp: tường, cửa, ống nước, điều hoà, đồ phơi, đèn cuối ngõ |
| `env-shopfront.js` | `PM.shopfront(kit,{kind,closed,text,light,interior,depth,interiorHeight})` | mặt tiền; `kind`: `convenience / pharmacy / tea`; khi nạp `env-shop-interior.js`, quán mở mặc định có phòng 3D phía sau |
| `env-shop-interior.js` | `PM.shopInterior(kit,{parent,kind,w,depth,h,sealed})` | phòng 3D: sàn, tường, trần, kệ hàng, quầy, tủ mát, bàn trà, đèn; `sealed` là vỏ tối cho quán đóng |
| `env-plaza.js` | `PM.plaza(kit,{text})` | quảng trường nhỏ + sân khấu, giàn đèn, loa, ghế, dây bóng |
| `env-wayfinding.js` | `PM.wayfinding(kit,{...})` | biển chỉ dẫn 3 mũi tên chữ Hán |
| `env-wayfinding.js` | `PM.marketMap(kit,{light})` | bảng bản đồ chợ vẽ canvas, đèn treo |

Quán có 3 biến thể nội thất: tiện lợi (kệ hàng, tủ mát, quầy thu ngân, giỏ snack), nhà thuốc
(kệ thuốc, kệ tường + poster, dấu thập xanh), quán trà (quầy ấm, bàn ghế thấp, menu, đèn lồng,
vách lưới). Nút **Vào quán** trong `market_template.html` đưa camera lần lượt vào 4 quán mẫu.

## Thác — `PM.waterfall`

| File | Hàm | Model |
|---|---|---|
| `waterfall.js` | `PM.waterfall(kit,{x,y,z,w,h})` | thác 3 vạt giấy, sợi nước trôi, bọt chân + bụi nước (`y` = mép trên) |

## Động vật — `PM.creatures.*`

| File | Hàm | Model |
|---|---|---|
| `deer.js` | `PM.deer(kit,{x,z,yaw,s,y})` | hươu cúi gặm cỏ |
| `fox.js` | `PM.fox(kit,{x,z,yaw,s,y})` | cáo ngồi, vẫy đuôi |
| `rabbit.js` | `PM.rabbit(kit,{x,z,yaw,s,color,off})` | thỏ nhảy tại chỗ |
| `duck.js` | `PM.duck(kit,{scale,body,wing})` | một con vịt + vệt nước |
| `duck.js` | `PM.ducks(kit,[[scale,body,wing],…])` | đàn vịt bơi vòng (1 callback) |
| `owl.js` | `PM.owl(kit,{x,z,yaw,s,y})` | cú quay đầu, vỗ cánh |
| `frog.js` | `PM.lilyPad(kit,x,z,r,turn)` | lá súng |
| `frog.js` | `PM.lotus(kit,pad)` | hoa sen 2 vòng cánh |
| `frog.js` | `PM.frog(kit,{x,z,yaw,s,y})` | ếch phồng cổ họng, nhảy |
| `butterfly.js` | `PM.butterflies(kit,[[x,y,z,color],…])` | bướm bay quanh hoa (1 callback) |
| `stray-cat.js` | `PM.strayCat(kit,{x,z,yaw,s,color})` | mèo hoang ngồi, ve vẩy đuôi |
| `stray-dog.js` | `PM.strayDog(kit,{x,z,yaw,s,color})` | chó hoang nằm, thè lưỡi, vẫy đuôi |
| `pigeon.js` | `PM.pigeon(kit,{x,z,yaw,s,color,phase})` | bồ câu mổ hạt, gật đầu, vỗ cánh |

## Kit

`PM.createKit({T, scene, groundY, riverX, riverW, smooth, glowTexture, rnd, range, pick, onFrame})`

| Field | Dùng để |
|---|---|
| `T` `scene` `V` | THREE, scene, `Vector3` |
| `mat` `fur` `cloth` | vật liệu Phong; cache lông thú / vải mỏng |
| `add` `thin` `ball` `gem` `cone` `tube` `group` | khối cơ bản (`ball`/`gem` dùng `ico1`/`ico0`) |
| `eye` `animal` `blink` | mắt, gốc con vật (`animal` đặt `y = groundY-0.04`), nháy mắt |
| `lantern` `stringLine` | đèn lồng (có PointLight) + đường nhiều điểm |
| `groundY` `riverX` `riverW` `smooth` | địa hình, lòng suối, nội suy |
| `rnd` `range` `pick` | RNG Park–Miller seed 11 — **thứ tự gọi quyết định cảnh** |
| `wind` `time` `dummy` | mảng đung đưa, uniform `uTime`, Object3D ghép instance |
| `onFrame(fn)` | đăng ký animation mỗi frame (thay cho `critters.push`) |
| `flora` `pineSets` `wingGeo` | cache nội bộ (`__flora`, `__pineSets`, `__wingGeo`) |

## Thêm model mới

1. Tạo `models/<tên>.js` theo mẫu:

```js
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};
PM.<tên> = function (kit, o) {
  const { T, group, ball, animal, onFrame } = kit;
  const root = animal(o.x, o.z, o.yaw, o.s, o.y);
  // … dựng hình …
  onFrame(t => { /* animation */ });
  return root;               // hoặc {root, head, …}
};
})(typeof window !== 'undefined' ? window : globalThis);
```

2. Thêm `<script src="models/<tên>.js"></script>` vào HTML **trước** `index.js`.
3. Khai báo trong `PM.models` / `PM.plants` / `PM.creatures` / `PM.houses` / `PM.env` ở
   `index.js`, rồi gọi `PM.<nhóm>.<tên>(kit, {...})` trong template tương ứng.

Không dùng `const/let` ở top-level file model (chỉ `PM.*`) để tránh rò rỉ global.

## Kiểm chứng

```bash
for f in models/*.js; do node --check "$f"; done          # 62 file
awk '/^<script>$/{f=1;next} /^<\/script>$/{f=0} f' all_model_template.html > /tmp/i.js
node --check /tmp/i.js                                    # inline cảnh rừng
awk '/^<script>$/{f=1;next} /^<\/script>$/{f=0} f' market_template.html > /tmp/m.js
node --check /tmp/m.js                                    # inline chợ đêm
```

Trong Chromium: `all_model_template.html` 0 `pageerror`, 31 nhãn khi bấm "Hiện tên";
`market_template.html` 0 `pageerror`, 31 nhãn; nút "Vào quán" lần lượt đưa camera vào 4 nội thất
mẫu (tiện lợi / nhà thuốc / quán trà / quán phố Bắc). **Toàn cảnh** bật/tắt được; chế độ
**Điều khiển** đã thử giữ `W` (nhân vật đi, camera bám theo), `Esc` thoát; 0 `pageerror`.