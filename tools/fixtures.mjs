// Representative call parameters for every model family.
// These are audit fixtures, not a replacement for the templates' layouts.
// `bake: true` marks the models promoted to the GLB pilot.

export const auditFixtures = [
  // ---- characters ----
  { id: 'character/ao-dai', file: 'ao-dai.js', invoke: (PM, k) => PM.aoDai(k, { x: 0, z: 0, yaw: 0, s: 1 }) },
  { id: 'character/angler', file: 'angler.js', invoke: (PM, k) => PM.angler(k, { x: 0, z: 0, yaw: 0, s: 1 }) },
  { id: 'character/lantern-girl', file: 'lantern-girl.js', invoke: (PM, k) => PM.lanternGirl(k, { x: 0, z: 0, yaw: 0, s: 1 }) },
  { id: 'character/kite-boy', file: 'kite-boy.js', invoke: (PM, k) => PM.kiteBoy(k, { x: 0, z: 0, yaw: 0, s: 1 }) },
  { id: 'character/reader', file: 'reader.js', invoke: (PM, k) => PM.reader(k, { x: 0, z: 0, yaw: 0, s: 1 }) },
  { id: 'character/vendor-cake', file: 'vendor-cake.js', invoke: (PM, k) => PM.vendorCake(k, { x: 0, z: 0, yaw: 0, s: 1 }) },
  { id: 'character/vendor-skewer', file: 'vendor-skewer.js', invoke: (PM, k) => PM.vendorSkewer(k, { x: 0, z: 0, yaw: 0, s: 1 }) },
  { id: 'character/vendor-milktea', file: 'vendor-milktea.js', invoke: (PM, k) => PM.vendorMilktea(k, { x: 0, z: 0, yaw: 0, s: 1 }) },
  { id: 'character/vendor-antique', file: 'vendor-antique.js', invoke: (PM, k) => PM.vendorAntique(k, { x: 0, z: 0, yaw: 0, s: 1 }) },
  { id: 'character/shopper-walk', file: 'shopper.js', invoke: (PM, k) => PM.shopper(k, { x: 0, z: 0, yaw: 0, s: 1, kind: 'walk' }) },
  { id: 'character/street-musician', file: 'street-musician.js', invoke: (PM, k) => PM.streetMusician(k, { x: 0, z: 0, yaw: 0, s: 1 }) },
  { id: 'character/fortune-teller', file: 'fortune-teller.js', invoke: (PM, k) => PM.fortuneTeller(k, { x: 0, z: 0, yaw: 0, s: 1 }) },
  { id: 'character/rickshaw-puller', file: 'rickshaw-puller.js', invoke: (PM, k) => PM.rickshawPuller(k, { x: 0, z: 0, yaw: 0, s: 1 }) },
  {
    id: 'character/player',
    file: 'player.js',
    invoke: (PM, k) => PM.player(k, { x: 0, z: 0, yaw: 0, s: 1, base: 0, hat: true, bag: true, scarf: true, walkState: { move: 0, phase: 0 } }),
  },

  // ---- flora ----
  { id: 'flora/leafy-tree', file: 'tree.js', invoke: (PM, k) => PM.leafyTree(k, 0, 0, 1.05, PM.GREEN) },
  { id: 'flora/willow', file: 'tree.js', invoke: (PM, k) => PM.willow(k, 0, 0, 0.95) },
  { id: 'flora/pine', file: 'tree.js', invoke: (PM, k) => PM.pine(k, 0, 0, 0, 1) },
  { id: 'flora/flamboyant', file: 'flamboyant.js', invoke: (PM, k) => PM.flamboyant(k, 0, 0, 1) },
  { id: 'flora/palm', file: 'palm.js', invoke: (PM, k) => PM.palm(k, 0, 0, 1) },
  { id: 'flora/bamboo', file: 'bamboo.js', invoke: (PM, k) => PM.bamboo(k, 0, 0, 1) },
  { id: 'flora/birch', file: 'birch.js', invoke: (PM, k) => PM.birch(k, 0, 0, 1) },
  { id: 'flora/banana', file: 'banana.js', invoke: (PM, k) => PM.banana(k, 0, 0, 1) },
  { id: 'flora/bang', file: 'bang.js', invoke: (PM, k) => PM.bang(k, 0, 0, 1) },
  { id: 'flora/grass', file: 'grass.js', invoke: (PM, k) => PM.grass(k, { count: 17000, bare: [] }) },
  { id: 'flora/flowers', file: 'flowers.js', invoke: (PM, k) => PM.flowers(k, { count: 300, bare: [] }) },
  { id: 'flora/fireflies', file: 'fireflies.js', invoke: (PM, k) => PM.fireflies(k, { count: 90 }) },
  { id: 'flora/petals', file: 'petals.js', invoke: (PM, k) => PM.petals(k, { count: 160, spots: [[0, 0], [3, 2], [-4, 1]] }) },
  { id: 'flora/lau', file: 'undergrowth.js', invoke: (PM, k) => PM.lau(k, [[0, 0, 1], [2, 1, 0.8], [-3, 2, 1.2], [4, -2, 0.9], [-5, -1, 1.1]]) },
  { id: 'flora/nen', file: 'undergrowth.js', invoke: (PM, k) => PM.nen(k) },
  { id: 'flora/duong-xi', file: 'undergrowth.js', invoke: (PM, k) => PM.duongXi(k, [[0, 0, 1], [2, 1, 0.8], [-3, 2, 1.2], [4, -2, 0.9]]) },
  { id: 'flora/ba-la', file: 'undergrowth.js', invoke: (PM, k) => PM.baLa(k, [[0, 0, 1], [2, 1, 0.8], [-3, 2, 1.2], [4, -2, 0.9]]) },
  { id: 'flora/hong', file: 'undergrowth.js', invoke: (PM, k) => PM.hong(k, [[0, 0, 1], [2, 1, 0.8], [-3, 2, 1.2]]) },

  // ---- houses ----
  { id: 'house/stilt', file: 'house-stilt.js', invoke: (PM, k) => PM.houseStilt(k, { x: 0, z: 0, s: 1, yaw: 0 }) },
  { id: 'house/tiled', file: 'house-tiled.js', invoke: (PM, k) => PM.houseTiled(k, { x: 0, z: 0, s: 1, yaw: 0 }) },
  { id: 'house/hut', file: 'house-hut.js', invoke: (PM, k) => PM.houseHut(k, { x: 0, z: 0, s: 1, yaw: 0 }) },
  { id: 'waterfall', file: 'waterfall.js', invoke: (PM, k) => PM.waterfall(k, { x: 0, y: 4, z: 0, w: 3, h: 4 }) },

  // ---- creatures ----
  { id: 'creature/deer', file: 'deer.js', invoke: (PM, k) => PM.deer(k, { x: 0, z: 0, yaw: 0, s: 1 }) },
  { id: 'creature/fox', file: 'fox.js', invoke: (PM, k) => PM.fox(k, { x: 0, z: 0, yaw: 0, s: 1 }) },
  { id: 'creature/rabbit', file: 'rabbit.js', invoke: (PM, k) => PM.rabbit(k, { x: 0, z: 0, yaw: 0, s: 1 }) },
  { id: 'creature/duck', file: 'duck.js', invoke: (PM, k) => PM.duck(k, { x: 0, z: 0 }) },
  { id: 'creature/ducks', file: 'duck.js', invoke: (PM, k) => PM.ducks(k, [[1, 1, 1], [0.8, 0, 0], [0.9, 0, 1]]) },
  { id: 'creature/owl', file: 'owl.js', invoke: (PM, k) => PM.owl(k, { x: 0, z: 0, yaw: 0, s: 1 }) },
  {
    id: 'creature/lily-lotus',
    file: 'frog.js',
    invoke: (PM, k) => {
      const pad = PM.lilyPad(k, 0, 0, 0.6, 0);
      PM.lotus(k, pad);
      return pad;
    },
  },
  { id: 'creature/frog', file: 'frog.js', invoke: (PM, k) => PM.frog(k, { x: 0, z: 0, yaw: 0, s: 1 }) },
  { id: 'creature/butterflies', file: 'butterfly.js', invoke: (PM, k) => PM.butterflies(k, [[0, 1, 0, 0xffc46a], [1, 1.2, 1, 0x8fd0ff], [-1, 0.8, 2, 0xff9ec4]]) },
  { id: 'creature/stray-cat', file: 'stray-cat.js', invoke: (PM, k) => PM.strayCat(k, { x: 0, z: 0, yaw: 0, s: 1 }) },
  { id: 'creature/stray-dog', file: 'stray-dog.js', invoke: (PM, k) => PM.strayDog(k, { x: 0, z: 0, yaw: 0, s: 1 }) },
  { id: 'creature/pigeon', file: 'pigeon.js', invoke: (PM, k) => PM.pigeon(k, { x: 0, z: 0, yaw: 0, s: 1 }) },

  // ---- environment ----
  { id: 'env/gate', file: 'env-gate.js', invoke: (PM, k) => PM.envGate(k, { x: 0, z: 0, yaw: 0, s: 1 }) },
  { id: 'env/stall-food', file: 'env-stalls.js', invoke: (PM, k) => PM.envStall(k, { x: 0, z: 0, yaw: 0, s: 1, kind: 'food' }) },
  { id: 'env/stall-souvenir', file: 'env-stalls.js', invoke: (PM, k) => PM.envStall(k, { x: 0, z: 0, yaw: 0, s: 1, kind: 'souvenir' }) },
  { id: 'env/stall-toy', file: 'env-stalls.js', invoke: (PM, k) => PM.envStall(k, { x: 0, z: 0, yaw: 0, s: 1, kind: 'toy' }) },
  { id: 'env/stall-clothes', file: 'env-stalls.js', invoke: (PM, k) => PM.envStall(k, { x: 0, z: 0, yaw: 0, s: 1, kind: 'clothes' }) },
  { id: 'env/cart-skewer', file: 'env-carts.js', invoke: (PM, k) => PM.foodCart(k, { x: 0, z: 0, yaw: 0, kind: 'skewer' }) },
  { id: 'env/cart-bao', file: 'env-carts.js', invoke: (PM, k) => PM.foodCart(k, { x: 0, z: 0, yaw: 0, kind: 'bao' }) },
  { id: 'env/cart-milktea', file: 'env-carts.js', invoke: (PM, k) => PM.foodCart(k, { x: 0, z: 0, yaw: 0, kind: 'milktea' }) },
  { id: 'env/cart-noodle', file: 'env-carts.js', invoke: (PM, k) => PM.foodCart(k, { x: 0, z: 0, yaw: 0, kind: 'noodle' }) },
  { id: 'env/table-set', file: 'env-furniture.js', invoke: (PM, k) => PM.envTableSet(k, { x: 0, z: 0, yaw: 0 }) },
  { id: 'env/stool-stack', file: 'env-furniture.js', invoke: (PM, k) => PM.envStoolStack(k, { x: 0, z: 0, yaw: 0, count: 6 }) },
  { id: 'env/red-lantern', file: 'env-lanterns.js', invoke: (PM, k) => PM.redLantern(k, { x: 0, y: 2.4, z: 0, s: 1 }) },
  { id: 'env/lantern-string', file: 'env-lanterns.js', invoke: (PM, k) => PM.lanternString(k, { a: [-3, 4.2, 0], b: [3, 4.2, 0], count: 8 }) },
  { id: 'env/neon-sign', file: 'env-signs.js', invoke: (PM, k) => PM.neonSign(k, { text: '夜市', w: 2, h: 0.8, color: 0xff5a3c }) },
  { id: 'env/led-strip', file: 'env-signs.js', invoke: (PM, k) => PM.ledStrip(k, { w: 4, count: 16, pole: true }) },
  { id: 'env/utility-pole', file: 'env-utility.js', invoke: (PM, k) => PM.utilityPole(k, { x: 0, z: 0, h: 6.6 }) },
  { id: 'env/wire-run', file: 'env-utility.js', invoke: (PM, k) => PM.wireRun(k, { a: [0, 6, 0], b: [8, 6, 0], count: 4 }) },
  { id: 'env/trash-bin', file: 'env-props.js', invoke: (PM, k) => PM.trashBin(k, { x: 0, z: 0, yaw: 0 }) },
  { id: 'env/planter', file: 'env-props.js', invoke: (PM, k) => PM.planter(k, { x: 0, z: 0, yaw: 0 }) },
  { id: 'env/flower-pot', file: 'env-props.js', invoke: (PM, k) => PM.flowerPot(k, { x: 0, z: 0, yaw: 0 }) },
  { id: 'env/awning-stripe', file: 'env-awning.js', invoke: (PM, k) => PM.awning(k, { x: 0, z: 0, yaw: 0, kind: 'stripe' }) },
  { id: 'env/awning-walls', file: 'env-awning.js', invoke: (PM, k) => PM.awning(k, { x: 0, z: 0, yaw: 0, kind: 'tarp', walls: true }) },
  { id: 'env/street', file: 'env-ground.js', invoke: (PM, k) => PM.street(k, { x: 0, z: 0, w: 20, d: 12, sidewalk: 2, potholes: [[-2, 1.3], [4, -2.1]] }) },
  { id: 'env/alley', file: 'env-alley.js', invoke: (PM, k) => PM.alley(k, { x: 0, z: 0, yaw: 0, s: 1, w: 2.8, d: 6.4, h: 4.4 }) },
  {
    id: 'env/shopfront',
    file: 'env-shopfront.js',
    invoke: (PM, k) => PM.shopfront(k, { x: 0, z: 0, yaw: 0, kind: 'convenience', closed: false, light: true }),
  },
  {
    id: 'env/shop-interior',
    file: 'env-shop-interior.js',
    invoke: (PM, k) => {
      const parent = k.group(k.scene, 0, 0, 0);
      PM.shopInterior(k, { parent, kind: 'tea', w: 4, depth: 5, h: 2.8 });
      return parent;
    },
  },
  { id: 'env/plaza', file: 'env-plaza.js', invoke: (PM, k) => PM.plaza(k, { x: 0, z: 0 }) },
  { id: 'env/wayfinding', file: 'env-wayfinding.js', invoke: (PM, k) => PM.wayfinding(k, { x: 0, z: 0, yaw: 0 }) },
  { id: 'env/market-map', file: 'env-wayfinding.js', invoke: (PM, k) => PM.marketMap(k, { x: 0, z: 0, yaw: 0 }) },
];

// GLB pilot. `duration` is the exact common period of every onFrame callback
// (all animated nodes must be periodic and transform-only).
export const bakeFixtures = [
  {
    id: 'env/trash-bin',
    file: 'env-props.js',
    category: 'static',
    invoke: (PM, k) => PM.trashBin(k, { x: 0, z: 0, yaw: 0 }),
  },
  {
    id: 'env/table-set',
    file: 'env-furniture.js',
    category: 'static',
    invoke: (PM, k) => PM.envTableSet(k, { x: 0, z: 0, yaw: 0 }),
  },
  {
    id: 'env/stool-stack',
    file: 'env-furniture.js',
    category: 'static',
    invoke: (PM, k) => PM.envStoolStack(k, { x: 0, z: 0, yaw: 0, count: 6 }),
  },
  {
    id: 'env/flower-pot',
    file: 'env-props.js',
    category: 'animated',
    duration: (2 * Math.PI) / 1.1,
    sampleHz: 30,
    invoke: (PM, k) => PM.flowerPot(k, { x: 0, z: 0, yaw: 0 }),
  },
  {
    id: 'env/awning-stripe',
    file: 'env-awning.js',
    category: 'animated',
    duration: (2 * Math.PI) / 1.25,
    sampleHz: 30,
    invoke: (PM, k) => PM.awning(k, { x: 0, z: 0, yaw: 0, kind: 'stripe' }),
  },
];
