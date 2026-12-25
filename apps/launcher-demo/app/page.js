import Link from 'next/link';
import { GAMES } from '@wenji/three-assets/catalog';

export default function LauncherPage() {
  return (
    <main className="launcher">
      <header>
        <span className="kicker">Wenji · Game Launcher</span>
        <h1>Chọn một trò chơi.</h1>
        <p>
          Trang này chỉ là catalog tĩnh. Không có Three.js, không có manifest và không có request
          model 3D. Khi bạn mở một game, route tương ứng mới tải engine, manifest và đúng bộ asset
          của level đó.
        </p>
      </header>
      <section className="game-grid" aria-label="Danh sách game">
        {GAMES.map((game) => (
          <Link className="game-card" href={`/play/${game.id}`} key={game.id}>
            <h2>{game.title}</h2>
            <p>{game.tagline}</p>
            <div className="meta">
              <span>{game.levels.length} level</span>
              <span>·</span>
              <span>GLB + Meshopt</span>
            </div>
          </Link>
        ))}
      </section>
      <p className="note">
        Kiểm chứng bundle: <code>next build</code> tách chunk theo route; launcher không import
        <code> three</code> hoặc <code>@wenji/three-assets/boot</code>.
      </p>
    </main>
  );
}
