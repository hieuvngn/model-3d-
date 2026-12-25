# Model audit — procedural Three.js library

Generated: 2026-12-03T13:26:22.416Z

- Model files: **62** (220.6 KiB JS, uncompressed)
- Fixtures exercised: **77** (77 ok, 0 failed)
- Total draw calls: **3222**, triangles: **413,309**
- Materials: **1371**, textures: **49**, onFrame callbacks: **92**

| Fixture | File | Draws | Triangles | Mats | Tex | onFrame | Instanced | Lights | Sprites | Build ms | Heap KB |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| character/ao-dai | ao-dai.js | 40 | 2,632 | 15 | 0 | 1 | 0 | 0 | 0 | 26.84 | 1094 |
| character/angler | angler.js | 41 | 2,306 | 20 | 0 | 1 | 0 | 0 | 0 | 3.82 | 57 |
| character/lantern-girl | lantern-girl.js | 43 | 2,772 | 19 | 0 | 2 | 0 | 1 | 1 | 4.85 | 60 |
| character/kite-boy | kite-boy.js | 48 | 1,722 | 28 | 0 | 1 | 0 | 0 | 0 | 3.18 | 71 |
| character/reader | reader.js | 60 | 3,264 | 23 | 0 | 2 | 0 | 1 | 1 | 4.43 | 110 |
| character/vendor-cake | vendor-cake.js | 72 | 3,944 | 22 | 0 | 1 | 0 | 0 | 0 | 3.88 | 24 |
| character/vendor-skewer | vendor-skewer.js | 50 | 2,212 | 19 | 0 | 1 | 0 | 0 | 0 | 2.44 | 0 |
| character/vendor-milktea | vendor-milktea.js | 58 | 3,030 | 22 | 0 | 1 | 0 | 0 | 0 | 3.48 | 40 |
| character/vendor-antique | vendor-antique.js | 62 | 3,056 | 22 | 0 | 1 | 0 | 0 | 0 | 3.07 | 71 |
| character/shopper-walk | shopper.js | 32 | 1,774 | 12 | 0 | 1 | 0 | 0 | 0 | 1.88 | 0 |
| character/street-musician | street-musician.js | 54 | 2,430 | 24 | 0 | 1 | 0 | 0 | 0 | 2.64 | 134 |
| character/fortune-teller | fortune-teller.js | 76 | 3,268 | 25 | 0 | 1 | 0 | 0 | 2 | 3.63 | 126 |
| character/rickshaw-puller | rickshaw-puller.js | 81 | 3,542 | 25 | 0 | 1 | 0 | 0 | 0 | 3.41 | 53 |
| character/player | player.js | 38 | 2,064 | 16 | 0 | 1 | 0 | 0 | 0 | 1.76 | 0 |
| flora/leafy-tree | tree.js | 10 | 18,676 | 7 | 0 | 0 | 202 | 0 | 0 | 6.31 | 0 |
| flora/willow | tree.js | 6 | 14,312 | 4 | 0 | 0 | 1032 | 0 | 0 | 2.85 | 27 |
| flora/pine | tree.js | 6 | 344 | 2 | 0 | 0 | 0 | 0 | 0 | 2.88 | 0 |
| flora/flamboyant | flamboyant.js | 11 | 31,030 | 7 | 0 | 0 | 339 | 0 | 0 | 4.28 | 49 |
| flora/palm | palm.js | 33 | 1,256 | 21 | 0 | 0 | 0 | 0 | 0 | 3.82 | 112 |
| flora/bamboo | bamboo.js | 173 | 12,688 | 173 | 0 | 0 | 880 | 0 | 0 | 8.77 | 815 |
| flora/birch | birch.js | 48 | 14,238 | 46 | 0 | 0 | 145 | 0 | 0 | 4.79 | 0 |
| flora/banana | banana.js | 45 | 2,027 | 22 | 0 | 0 | 0 | 0 | 0 | 1.77 | 0 |
| flora/bang | bang.js | 35 | 47,080 | 19 | 0 | 0 | 504 | 0 | 0 | 6.34 | 46 |
| flora/grass | grass.js | 1 | 102,000 | 1 | 0 | 0 | 17000 | 0 | 0 | 6.96 | 0 |
| flora/flowers | flowers.js | 3 | 22,500 | 3 | 0 | 0 | 900 | 0 | 0 | 1.83 | 21 |
| flora/fireflies | fireflies.js | 1 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0.85 | 0 |
| flora/petals | petals.js | 1 | 960 | 1 | 0 | 1 | 160 | 0 | 0 | 0.97 | 26 |
| flora/lau | undergrowth.js | 1 | 12,050 | 1 | 0 | 0 | 5 | 0 | 0 | 6.21 | 63 |
| flora/nen | undergrowth.js | 1 | 4,000 | 1 | 0 | 0 | 16 | 0 | 0 | 2.47 | 12 |
| flora/duong-xi | undergrowth.js | 1 | 1,080 | 1 | 0 | 0 | 4 | 0 | 0 | 1.87 | 44 |
| flora/ba-la | undergrowth.js | 2 | 10,077 | 2 | 0 | 0 | 381 | 0 | 0 | 2.04 | 0 |
| flora/hong | undergrowth.js | 1 | 7,980 | 1 | 0 | 0 | 3 | 0 | 0 | 10.77 | 30 |
| house/stilt | house-stilt.js | 49 | 568 | 49 | 0 | 1 | 0 | 0 | 1 | 2.11 | 293 |
| house/tiled | house-tiled.js | 40 | 440 | 40 | 0 | 2 | 0 | 0 | 1 | 1.47 | 0 |
| house/hut | house-hut.js | 16 | 182 | 16 | 0 | 1 | 0 | 0 | 2 | 1.21 | 0 |
| waterfall | waterfall.js | 23 | 214 | 23 | 0 | 1 | 0 | 0 | 3 | 2.01 | 42 |
| creature/deer | deer.js | 43 | 1,392 | 9 | 0 | 1 | 0 | 0 | 0 | 1.53 | 47 |
| creature/fox | fox.js | 36 | 1,866 | 5 | 0 | 1 | 0 | 0 | 0 | 0.99 | 0 |
| creature/rabbit | rabbit.js | 23 | 1,608 | 5 | 0 | 1 | 0 | 0 | 0 | 0.89 | 0 |
| creature/duck | duck.js | 13 | 825 | 5 | 0 | 0 | 0 | 0 | 0 | 1.04 | 0 |
| creature/ducks | duck.js | 39 | 2,475 | 8 | 0 | 1 | 0 | 0 | 0 | 1.34 | 119 |
| creature/owl | owl.js | 30 | 1,500 | 11 | 0 | 1 | 0 | 0 | 0 | 1.14 | 0 |
| creature/lily-lotus | frog.js | 22 | 344 | 6 | 0 | 0 | 0 | 0 | 0 | 1.05 | 0 |
| creature/frog | frog.js | 19 | 1,288 | 5 | 0 | 1 | 0 | 0 | 0 | 0.72 | 0 |
| creature/butterflies | butterfly.js | 27 | 900 | 19 | 0 | 3 | 0 | 0 | 0 | 1.45 | 88 |
| creature/stray-cat | stray-cat.js | 33 | 1,692 | 7 | 0 | 1 | 0 | 0 | 0 | 1.21 | 5 |
| creature/stray-dog | stray-dog.js | 28 | 1,862 | 9 | 0 | 1 | 0 | 0 | 0 | 1.08 | 0 |
| creature/pigeon | pigeon.js | 23 | 1,244 | 11 | 0 | 1 | 0 | 0 | 0 | 1.06 | 5 |
| env/gate | env-gate.js | 141 | 4,192 | 19 | 3 | 6 | 0 | 2 | 6 | 10.93 | 628 |
| env/stall-food | env-stalls.js | 68 | 1,597 | 33 | 3 | 2 | 0 | 0 | 3 | 6.47 | 0 |
| env/stall-souvenir | env-stalls.js | 69 | 2,708 | 31 | 3 | 3 | 0 | 0 | 4 | 6.37 | 15 |
| env/stall-toy | env-stalls.js | 58 | 1,590 | 30 | 3 | 4 | 0 | 0 | 2 | 4.45 | 0 |
| env/stall-clothes | env-stalls.js | 59 | 934 | 27 | 3 | 2 | 0 | 0 | 2 | 4.41 | 28 |
| env/cart-skewer | env-carts.js | 75 | 1,446 | 30 | 3 | 3 | 0 | 1 | 4 | 5.88 | 93 |
| env/cart-bao | env-carts.js | 66 | 2,024 | 22 | 3 | 2 | 0 | 0 | 3 | 4.72 | 0 |
| env/cart-milktea | env-carts.js | 64 | 1,762 | 26 | 3 | 1 | 0 | 0 | 4 | 5.02 | 17 |
| env/cart-noodle | env-carts.js | 56 | 1,502 | 23 | 3 | 2 | 0 | 0 | 3 | 4.84 | 0 |
| env/table-set | env-furniture.js | 46 | 1,184 | 7 | 0 | 0 | 0 | 0 | 0 | 1.56 | 0 |
| env/stool-stack | env-furniture.js | 30 | 768 | 4 | 0 | 0 | 0 | 0 | 0 | 1.38 | 0 |
| env/red-lantern | env-lanterns.js | 8 | 602 | 5 | 0 | 1 | 0 | 0 | 1 | 1.33 | 0 |
| env/lantern-string | env-lanterns.js | 65 | 4,976 | 13 | 0 | 8 | 0 | 0 | 8 | 4.78 | 358 |
| env/neon-sign | env-signs.js | 6 | 62 | 4 | 1 | 1 | 0 | 0 | 1 | 2.89 | 0 |
| env/led-strip | env-signs.js | 19 | 804 | 18 | 0 | 1 | 0 | 0 | 1 | 1.3 | 57 |
| env/utility-pole | env-utility.js | 24 | 544 | 7 | 0 | 1 | 0 | 0 | 1 | 1.53 | 56 |
| env/wire-run | env-utility.js | 4 | 640 | 1 | 0 | 0 | 0 | 0 | 0 | 1.78 | 0 |
| env/trash-bin | env-props.js | 12 | 396 | 7 | 0 | 0 | 0 | 0 | 0 | 0.89 | 0 |
| env/planter | env-props.js | 16 | 1,076 | 9 | 0 | 1 | 0 | 0 | 0 | 0.98 | 48 |
| env/flower-pot | env-props.js | 45 | 3,032 | 8 | 0 | 1 | 0 | 0 | 0 | 2.43 | 137 |
| env/awning-stripe | env-awning.js | 27 | 956 | 9 | 2 | 1 | 0 | 0 | 1 | 2.76 | 28 |
| env/awning-walls | env-awning.js | 33 | 1,028 | 11 | 2 | 1 | 0 | 0 | 1 | 2.5 | 37 |
| env/street | env-ground.js | 107 | 6,222 | 13 | 0 | 0 | 400 | 0 | 0 | 2.83 | 238 |
| env/alley | env-alley.js | 109 | 3,080 | 37 | 1 | 4 | 0 | 1 | 5 | 7.99 | 166 |
| env/shopfront | env-shopfront.js | 125 | 2,550 | 55 | 6 | 2 | 60 | 1 | 6 | 12.07 | 125 |
| env/shop-interior | env-shop-interior.js | 125 | 3,280 | 36 | 5 | 1 | 21 | 0 | 5 | 12.57 | 0 |
| env/plaza | env-plaza.js | 136 | 5,182 | 34 | 1 | 7 | 0 | 3 | 9 | 9.77 | 106 |
| env/wayfinding | env-wayfinding.js | 18 | 282 | 11 | 3 | 1 | 0 | 0 | 0 | 8.95 | 0 |
| env/market-map | env-wayfinding.js | 13 | 176 | 9 | 1 | 1 | 0 | 0 | 1 | 2.91 | 0 |

## Source feature matrix

| File | Bytes | onFrame | Instanced | Canvas | Shader | Lights | Sprites | Textures | RNG |
|---|---:|---:|---:|---:|---:|---:|---:|---:|:--:|
| angler.js | 2854 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| ao-dai.js | 1993 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| bamboo.js | 2334 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | yes |
| banana.js | 1742 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| bang.js | 1220 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| birch.js | 1257 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | yes |
| butterfly.js | 2091 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| deer.js | 2479 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| duck.js | 1941 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| env-alley.js | 5483 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| env-awning.js | 2374 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| env-carts.js | 7119 | 2 | 0 | 0 | 0 | 1 | 0 | 0 | no |
| env-furniture.js | 2835 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| env-gate.js | 4251 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | no |
| env-ground.js | 3774 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | no |
| env-lanterns.js | 1486 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| env-plaza.js | 4849 | 1 | 0 | 0 | 0 | 2 | 0 | 0 | no |
| env-props.js | 3418 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| env-shop-interior.js | 18026 | 1 | 3 | 0 | 0 | 0 | 0 | 0 | no |
| env-shopfront.js | 9077 | 2 | 0 | 0 | 0 | 1 | 0 | 0 | no |
| env-signs.js | 3997 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| env-stalls.js | 9288 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| env-utility.js | 3245 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | no |
| env-wayfinding.js | 5228 | 2 | 0 | 0 | 0 | 1 | 0 | 0 | no |
| fireflies.js | 1026 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | yes |
| flamboyant.js | 759 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| flowers.js | 1930 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | yes |
| fortune-teller.js | 4149 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| fox.js | 2203 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| frog.js | 2679 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| grass.js | 1307 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | yes |
| house-hut.js | 1397 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| house-stilt.js | 1920 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| house-tiled.js | 1422 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| kite-boy.js | 2985 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| lantern-girl.js | 1492 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| owl.js | 2273 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| palm.js | 1524 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| petals.js | 1185 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | yes |
| pigeon.js | 2573 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| player.js | 5378 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| rabbit.js | 1817 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| reader.js | 2484 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| rickshaw-puller.js | 3345 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| shopper.js | 4272 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| stray-cat.js | 2588 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| stray-dog.js | 3019 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| street-musician.js | 3257 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| tree.js | 4346 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | yes |
| undergrowth.js | 5246 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | yes |
| vendor-antique.js | 3972 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| vendor-cake.js | 2588 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| vendor-milktea.js | 2309 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| vendor-skewer.js | 2546 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | no |
| waterfall.js | 2627 | 1 | 0 | 0 | 0 | 0 | 1 | 0 | no |

## Methodology

Runtime columns are measured by loading every model through `PM.createKit()` in Node
with a headless canvas shim, invoking one representative fixture per model family.
`Draws` is the number of Mesh instances before merging; triangles account for
`InstancedMesh.count`. Heap is a GC-adjusted delta, excluding the shared THREE module.