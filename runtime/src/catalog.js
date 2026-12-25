// Pure metadata. This module MUST stay free of three.js imports so the game
// launcher can render it without pulling any 3D code into its bundle.
export const GAMES = [
  {
    id: 'night-market',
    title: 'Chợ Đêm Giấy',
    tagline: 'Dạo một vòng chợ đêm bằng giấy cắt.',
    description:
      'Bản demo tối giản dùng các asset GLB đã bake từ thư viện procedural: bàn ghế, ghế đẩu, thùng rác, chậu hoa và mái che.',
    levels: [
      { id: 'stall-row', title: 'Dãy sạp' },
      { id: 'courtyard', title: 'Sân nhỏ' },
    ],
  },
];

export function getGame(id) {
  return GAMES.find((game) => game.id === id) ?? null;
}
