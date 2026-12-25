// Game/level composition for the R2 manifest. Asset ids match the bake ids.
export const games = {
  'night-market': {
    title: 'Chợ Đêm Giấy',
    shared: ['env/table-set', 'env/stool-stack', 'env/trash-bin', 'env/flower-pot'],
    levels: {
      'stall-row': ['env/awning-stripe'],
      courtyard: [],
    },
  },
};
