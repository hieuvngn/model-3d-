import { notFound } from 'next/navigation';
import { GAMES, getGame } from '@wenji/three-assets/catalog';
import PlayClient from './play-client';

export function generateStaticParams() {
  return GAMES.map((game) => ({ game: game.id }));
}

export default async function PlayPage({ params }) {
  const { game } = await params;
  const meta = getGame(game);
  if (!meta) notFound();
  return <PlayClient game={meta} />;
}
