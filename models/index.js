/* Danh mục model: PM.models.<tên>(kit, {x, z, yaw, s}) cho nhân vật,
   PM.plants.<tên>(kit, ...) cho cây cối, PM.creatures.<tên>(kit, ...) cho động vật,
   PM.houses.<tên>(kit, {x, z, s, yaw}) cho nhà, PM.waterfall(kit, {x, y, z, w, h}) cho thác,
   PM.env.<tên>(kit, {x, z, yaw, s, ...}) cho môi trường & kiến trúc chợ đêm.
   Nạp sau tất cả file model. */
(function (global) {
'use strict';
const PM = global.PM = global.PM || {};
PM.models = {
  aoDai: PM.aoDai,
  angler: PM.angler,
  lanternGirl: PM.lanternGirl,
  kiteBoy: PM.kiteBoy,
  reader: PM.reader,
  vendorCake: PM.vendorCake,
  vendorSkewer: PM.vendorSkewer,
  vendorMilktea: PM.vendorMilktea,
  vendorAntique: PM.vendorAntique,
  shopper: PM.shopper,
  streetMusician: PM.streetMusician,
  fortuneTeller: PM.fortuneTeller,
  rickshawPuller: PM.rickshawPuller,
  player: PM.player
};
PM.plants = {
  leafyTree: PM.leafyTree,
  willow: PM.willow,
  pine: PM.pine,
  flamboyant: PM.flamboyant,
  palm: PM.palm,
  bamboo: PM.bamboo,
  birch: PM.birch,
  banana: PM.banana,
  bang: PM.bang,
  grass: PM.grass,
  flowers: PM.flowers,
  fireflies: PM.fireflies,
  petals: PM.petals,
  lau: PM.lau,
  nen: PM.nen,
  duongXi: PM.duongXi,
  baLa: PM.baLa,
  hong: PM.hong
};
PM.creatures = {
  deer: PM.deer,
  fox: PM.fox,
  rabbit: PM.rabbit,
  duck: PM.duck,
  ducks: PM.ducks,
  owl: PM.owl,
  lilyPad: PM.lilyPad,
  lotus: PM.lotus,
  frog: PM.frog,
  butterflies: PM.butterflies,
  strayCat: PM.strayCat,
  strayDog: PM.strayDog,
  pigeon: PM.pigeon
};
PM.houses = {
  stilt: PM.houseStilt,
  tiled: PM.houseTiled,
  hut: PM.houseHut
};
PM.env = {
  gate: PM.envGate,
  stall: PM.envStall,
  stallRow: PM.envStallRow,
  foodCart: PM.foodCart,
  tableSet: PM.envTableSet,
  stoolStack: PM.envStoolStack,
  redLantern: PM.redLantern,
  lanternString: PM.lanternString,
  neonSign: PM.neonSign,
  ledStrip: PM.ledStrip,
  utilityPole: PM.utilityPole,
  wireRun: PM.wireRun,
  trashBin: PM.trashBin,
  planter: PM.planter,
  flowerPot: PM.flowerPot,
  awning: PM.awning,
  street: PM.street,
  alley: PM.alley,
  shopfront: PM.shopfront,
  shopInterior: PM.shopInterior,
  plaza: PM.plaza,
  wayfinding: PM.wayfinding,
  marketMap: PM.marketMap
};
})(typeof window !== 'undefined' ? window : globalThis);